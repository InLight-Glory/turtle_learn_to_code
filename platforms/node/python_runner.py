"""Restricted local Python worker for Coding Champions.

This is defense-in-depth for a localhost, single-user teaching tool. It is not
an isolation boundary for a public multi-tenant code execution service.
"""

from __future__ import annotations

import ast
import io
import json
import random
import sys
import traceback
from contextlib import redirect_stdout

MAX_CODE = 20_000
MAX_INPUTS = 20
MAX_INPUT_LENGTH = 500
MAX_VIRTUAL_FILES = 10
MAX_FILE_LENGTH = 10_000

ALLOWED_NODE_TYPES = {
    ast.Module, ast.Expr, ast.Assign, ast.AugAssign, ast.Name, ast.Load, ast.Store,
    ast.Constant, ast.BinOp, ast.UnaryOp, ast.BoolOp, ast.Compare, ast.If,
    ast.For, ast.While, ast.FunctionDef, ast.arguments, ast.arg, ast.Return,
    ast.Break, ast.Continue, ast.Pass, ast.Call, ast.keyword, ast.List, ast.Dict,
    ast.Set, ast.Tuple, ast.Subscript, ast.Slice, ast.JoinedStr, ast.FormattedValue,
    ast.IfExp, ast.Import, ast.Attribute, ast.With, ast.withitem,
    ast.Add, ast.Sub, ast.Mult, ast.Div, ast.FloorDiv, ast.Mod, ast.Pow,
    ast.UAdd, ast.USub, ast.Not, ast.And, ast.Or,
    ast.Eq, ast.NotEq, ast.Lt, ast.LtE, ast.Gt, ast.GtE, ast.In, ast.NotIn,
}

ALLOWED_ATTRIBUTES = {
    "append", "strip", "lower", "upper", "title", "split", "read",
    "get", "keys", "values", "items", "count", "index", "randint",
}


class SafetyError(Exception):
    pass



class BoundedOutput(io.StringIO):
    def write(self, value):
        if self.tell() + len(value) > 64_000:
            raise SafetyError("Program output exceeded the 64,000 character lesson limit.")
        return super().write(value)

class SafetyVisitor(ast.NodeVisitor):
    def generic_visit(self, node: ast.AST) -> None:
        if type(node) not in ALLOWED_NODE_TYPES:
            raise SafetyError(f"{type(node).__name__} is not available in beginner lessons.")
        super().generic_visit(node)

    def visit_Import(self, node: ast.Import) -> None:
        if len(node.names) != 1 or node.names[0].name != "random" or node.names[0].asname:
            raise SafetyError("Only 'import random' is available in beginner lessons.")

    def visit_Attribute(self, node: ast.Attribute) -> None:
        if node.attr.startswith("_") or node.attr not in ALLOWED_ATTRIBUTES:
            raise SafetyError(f"The attribute '{node.attr}' is not available in beginner lessons.")
        self.visit(node.value)

    def visit_Name(self, node: ast.Name) -> None:
        if node.id.startswith("__"):
            raise SafetyError("Double-underscore names are not available.")

    def visit_Constant(self, node: ast.Constant) -> None:
        if isinstance(node.value, (str, bytes)) and len(node.value) > 10_000:
            raise SafetyError("A text value is too large for the lesson runner.")

    def visit_BinOp(self, node: ast.BinOp) -> None:
        if isinstance(node.op, ast.Pow) and isinstance(node.right, ast.Constant):
            if isinstance(node.right.value, (int, float)) and node.right.value > 100:
                raise SafetyError("That exponent is too large for the lesson runner.")
        self.generic_visit(node)


def safe_import(name, globals=None, locals=None, fromlist=(), level=0):
    if name != "random" or fromlist or level:
        raise ImportError("Only 'import random' is available.")
    random.seed(0)
    return random


def safe_range(*args):
    value = range(*args)
    if len(value) > 10_000:
        raise SafetyError("A range may contain at most 10,000 values.")
    return value


def safe_sorted(iterable, *, key=None, reverse=False):
    values = []
    for item in iterable:
        if len(values) >= 10_000:
            raise SafetyError("sorted() may process at most 10,000 values.")
        values.append(item)
    return sorted(values, key=key, reverse=reverse)

def make_input(values):
    iterator = iter(values)

    def safe_input(prompt=""):
        print(str(prompt), end="")
        try:
            return next(iterator)
        except StopIteration as exc:
            raise EOFError("The program requested more input values than were provided.") from exc

    return safe_input


def make_open(files):
    def safe_open(filename, mode="r", encoding="utf-8"):
        if mode != "r" or encoding.lower().replace("_", "-") != "utf-8":
            raise PermissionError("Lesson files are read-only UTF-8 text.")
        if not isinstance(filename, str) or filename not in files:
            raise FileNotFoundError(f"No lesson file named {filename!r}.")
        return io.StringIO(files[filename])

    return safe_open


def validate_request(payload):
    code = payload.get("code")
    inputs = payload.get("inputs", [])
    files = payload.get("files", {})
    if not isinstance(code, str) or not code.strip() or len(code) > MAX_CODE:
        raise SafetyError("Code must contain between 1 and 20,000 characters.")
    if not isinstance(inputs, list) or len(inputs) > MAX_INPUTS:
        raise SafetyError("Provide no more than 20 input values.")
    if any(not isinstance(value, str) or len(value) > MAX_INPUT_LENGTH for value in inputs):
        raise SafetyError("Each input value must be short text.")
    if not isinstance(files, dict) or len(files) > MAX_VIRTUAL_FILES:
        raise SafetyError("Too many virtual lesson files.")
    for name, value in files.items():
        if (
            not isinstance(name, str) or "/" in name or "\\" in name
            or name.startswith(".") or not isinstance(value, str)
            or len(value) > MAX_FILE_LENGTH
        ):
            raise SafetyError("A virtual lesson file is invalid.")
    return code, inputs, files


def run(payload):
    code, inputs, files = validate_request(payload)
    tree = ast.parse(code, filename="<lesson>", mode="exec")
    SafetyVisitor().visit(tree)
    compiled = compile(tree, "<lesson>", "exec")
    builtins = {
        "print": print, "input": make_input(inputs), "open": make_open(files),
        "int": int, "float": float, "str": str, "bool": bool, "len": len,
        "range": safe_range, "min": min, "max": max, "sum": sum, "sorted": safe_sorted,
        "enumerate": enumerate, "abs": abs, "round": round, "list": list,
        "zip": zip,
        "__import__": safe_import,
    }
    namespace = {"__builtins__": builtins, "__name__": "__lesson__"}
    output = BoundedOutput()
    with redirect_stdout(output):
        exec(compiled, namespace, namespace)
    return {"ok": True, "stdout": output.getvalue()}


def main():
    try:
        payload = json.load(sys.stdin)
        result = run(payload)
    except SyntaxError as error:
        result = {
            "ok": False,
            "error": f"SyntaxError: {error.msg}",
            "line": error.lineno,
            "kind": "syntax",
        }
    except SafetyError as error:
        result = {"ok": False, "error": str(error), "kind": "safety"}
    except Exception as error:
        frames = traceback.extract_tb(error.__traceback__)
        lesson_frame = next((frame for frame in reversed(frames) if frame.filename == "<lesson>"), None)
        result = {
            "ok": False,
            "error": f"{type(error).__name__}: {error}",
            "line": lesson_frame.lineno if lesson_frame else None,
            "kind": "runtime",
        }
    json.dump(result, sys.stdout, ensure_ascii=False)


if __name__ == "__main__":
    main()

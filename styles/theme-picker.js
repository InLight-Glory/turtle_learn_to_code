(() => {
    const picker = document.querySelector('.theme-picker');
    if (!picker || window.frameElement?.id === 'lesson-player') return;

    picker.innerHTML = `
        <label class="theme-picker-label">
            Theme
            <select autocomplete="off">
                <option value="white">White</option>
                <option value="ocean">Ocean</option>
                <option value="forest">Forest</option>
                <option value="sunrise">Sunrise</option>
            </select>
        </label>
        <label class="theme-picker-toggle">
            <input type="checkbox" role="switch" autocomplete="off">
            Dark
        </label>
    `;

    const root = document.documentElement;
    const theme = picker.querySelector('select');
    const dark = picker.querySelector('input');
    const lesson = document.getElementById('lesson-player');

    function syncLessonTheme() {
        const lessonRoot = lesson?.contentDocument?.documentElement;
        if (!lessonRoot) return;

        const activeTheme = root.dataset.appTheme;
        if (activeTheme) {
            lessonRoot.dataset.appTheme = activeTheme;
        } else {
            delete lessonRoot.dataset.appTheme;
        }
    }

    function applyTheme() {
        if (theme.value === 'white' && !dark.checked) {
            delete root.dataset.appTheme;
        } else {
            root.dataset.appTheme = theme.value + (dark.checked ? '-dark' : '');
        }
        syncLessonTheme();
    }

    function resetTheme() {
        theme.value = 'white';
        dark.checked = false;
        applyTheme();
    }

    picker.addEventListener('change', applyTheme);
    lesson?.addEventListener('load', syncLessonTheme);
    window.addEventListener('pageshow', event => {
        if (event.persisted) resetTheme();
    });
    resetTheme();
})();


document.addEventListener('DOMContentLoaded', () => {
            
    // --- Elementos Comunes ---
    const tabStopwatch = document.getElementById('tab-stopwatch');
    const tabCountdown = document.getElementById('tab-countdown');
    const stopwatchPanel = document.getElementById('stopwatch-panel');
    const countdownPanel = document.getElementById('countdown-panel');

    // --- Lógica de Pestañas ---
    tabStopwatch.addEventListener('click', () => {
        stopwatchPanel.classList.remove('hidden');
        countdownPanel.classList.add('hidden');
        tabStopwatch.classList.add('tab-active');
        tabCountdown.classList.remove('tab-active');
        tabCountdown.classList.add('text-gray-400', 'hover:text-gray-200');
    });

    tabCountdown.addEventListener('click', () => {
        stopwatchPanel.classList.add('hidden');
        countdownPanel.classList.remove('hidden');
        tabCountdown.classList.add('tab-active');
        tabStopwatch.classList.remove('tab-active');
        tabStopwatch.classList.add('text-gray-400', 'hover:text-gray-200');
    });

    // --- Lógica del Cronómetro (Stopwatch) ---
    const swDisplay = document.getElementById('stopwatch-display');
    const swStartBtn = document.getElementById('sw-start');
    const swStopBtn = document.getElementById('sw-stop');
    const swLapBtn = document.getElementById('sw-lap');
    const swResetBtn = document.getElementById('sw-reset');
    const lapsContainer = document.getElementById('laps-container');

    let swInterval;
    let swStartTime;
    let swElapsedTime = 0;
    let laps = [];
    let lapCounter = 1;

    function formatStopwatchTime(ms) {
        const totalSeconds = Math.floor(ms / 1000);
        const hours = Math.floor(totalSeconds / 3600).toString().padStart(2, '0');
        const minutes = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, '0');
        const seconds = (totalSeconds % 60).toString().padStart(2, '0');
        const milliseconds = (ms % 1000).toString().padStart(3, '0');
        
        return `${hours}:${minutes}:${seconds}<span class="text-4xl sm:text-5xl text-gray-400">.${milliseconds}</span>`;
    }

    function updateStopwatch() {
        const now = Date.now();
        swElapsedTime = now - swStartTime;
        swDisplay.innerHTML = formatStopwatchTime(swElapsedTime);
    }

    swStartBtn.addEventListener('click', () => {
        // Inicia (o reanuda) el cronómetro
        // Se resta el tiempo ya transcurrido para continuar desde donde se pausó
        swStartTime = Date.now() - swElapsedTime;
        swInterval = setInterval(updateStopwatch, 10); // Actualiza cada 10ms

        // Actualiza UI de botones
        swStartBtn.classList.add('hidden');
        swStopBtn.classList.remove('hidden');
        swLapBtn.disabled = false;
        swResetBtn.disabled = false;
    });

    swStopBtn.addEventListener('click', () => {
        // Detiene el intervalo
        clearInterval(swInterval);
        
        // Actualiza UI de botones
        swStopBtn.classList.add('hidden');
        swStartBtn.classList.remove('hidden');
        swLapBtn.disabled = true; // No se puede tomar vuelta si está pausado
    });

    swResetBtn.addEventListener('click', () => {
        // Limpia todo
        clearInterval(swInterval);
        swElapsedTime = 0;
        laps = [];
        lapCounter = 1;
        swDisplay.innerHTML = '00:00:00<span class="text-4xl sm:text-5xl text-gray-400">.000</span>';
        lapsContainer.innerHTML = '';
        
        // Resetea UI de botones al estado inicial
        swStopBtn.classList.add('hidden');
        swStartBtn.classList.remove('hidden');
        swLapBtn.disabled = true;
        swResetBtn.disabled = true;
    });

    swLapBtn.addEventListener('click', () => {
        const lapTime = swElapsedTime;
        laps.push(lapTime);
        
        const lapElement = document.createElement('div');
        lapElement.className = 'flex justify-between items-center p-2 border-b border-gray-700 font-mono text-sm';
        
        // Calcula el tiempo de esta vuelta (diferencia con la anterior)
        const previousLapTime = laps.length > 1 ? laps[laps.length - 2] : 0;
        const lapDuration = lapTime - previousLapTime;

        lapElement.innerHTML = `
            <span class="text-gray-400">Vuelta ${lapCounter}</span>
            <span class="text-lg">+${formatStopwatchTime(lapDuration)}</span>
            <span>${formatStopwatchTime(lapTime)}</span>
        `;
        lapsContainer.prepend(lapElement); // Agrega la nueva vuelta al principio
        lapCounter++;
    });


    // --- Lógica de la Cuenta Regresiva (Countdown) ---
    const cdDisplay = document.getElementById('cd-display');
    const cdStartBtn = document.getElementById('cd-start');
    const cdStopBtn = document.getElementById('cd-stop');
    const cdResetBtn = document.getElementById('cd-reset');
    const cdInputs = document.getElementById('cd-inputs');
    const cdHoursInput = document.getElementById('cd-hours');
    const cdMinutesInput = document.getElementById('cd-minutes');
    const cdSecondsInput = document.getElementById('cd-seconds');

    let cdInterval;
    let cdTargetTime;
    let cdRemainingTime = 0; // Almacena el tiempo restante al pausar
    let cdIsPaused = true;
    let cdInitialTime = 0;

    function formatCountdownTime(ms) {
        if (ms < 0) ms = 0;
        const totalSeconds = Math.floor(ms / 1000);
        const hours = Math.floor(totalSeconds / 3600).toString().padStart(2, '0');
        const minutes = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, '0');
        const seconds = (totalSeconds % 60).toString().padStart(2, '0');
        return `${hours}:${minutes}:${seconds}`;
    }

    function updateCountdown() {
        cdRemainingTime = cdTargetTime - Date.now();
        
        if (cdRemainingTime <= 0) {
            clearInterval(cdInterval);
            cdDisplay.textContent = "00:00:00";
            cdIsPaused = true;
            
            // Alarma visual
            document.body.classList.add('flash-alarm');
            setTimeout(() => document.body.classList.remove('flash-alarm'), 600);
            
            // Resetear UI
            cdStopBtn.classList.add('hidden');
            cdStartBtn.classList.remove('hidden');
            cdStartBtn.textContent = 'Iniciar';
            cdResetBtn.disabled = true;
            setInputsDisabled(false); // Habilitar inputs

        } else {
            cdDisplay.textContent = formatCountdownTime(cdRemainingTime);
        }
    }

    function setInputsDisabled(disabled) {
        cdHoursInput.disabled = disabled;
        cdMinutesInput.disabled = disabled;
        cdSecondsInput.disabled = disabled;
        cdInputs.classList.toggle('opacity-50', disabled);
    }

    cdStartBtn.addEventListener('click', () => {
        if (cdIsPaused) {
            // Si está pausado (o es la primera vez)
            if (cdRemainingTime <= 0) {
                // Es la primera vez o se reinició
                const hours = parseInt(cdHoursInput.value) || 0;
                const minutes = parseInt(cdMinutesInput.value) || 0;
                const seconds = parseInt(cdSecondsInput.value) || 0;
                cdInitialTime = (hours * 3600 + minutes * 60 + seconds) * 1000;
                
                if (cdInitialTime <= 0) return; // No iniciar si es 0
                
                cdRemainingTime = cdInitialTime;
            }
            
            // Define el tiempo objetivo basado en el tiempo restante
            cdTargetTime = Date.now() + cdRemainingTime;
            cdInterval = setInterval(updateCountdown, 100); // Actualiza cada 100ms
            
            setInputsDisabled(true);
            cdIsPaused = false;
            
            // Actualizar UI botones
            cdStartBtn.classList.add('hidden');
            cdStartBtn.textContent = 'Reanudar'; // Cambiar texto para la próxima vez
            cdStopBtn.classList.remove('hidden');
            cdResetBtn.disabled = false;
        }
    });

    cdStopBtn.addEventListener('click', () => {
        // Pausa el temporizador
        clearInterval(cdInterval);
        cdIsPaused = true;
        
        // Actualizar UI botones
        cdStopBtn.classList.add('hidden');
        cdStartBtn.classList.remove('hidden');
    });

    cdResetBtn.addEventListener('click', () => {
        clearInterval(cdInterval);
        cdIsPaused = true;
        cdRemainingTime = 0;
        
        // Muestra el tiempo inicial o el de los inputs
        const hours = parseInt(cdHoursInput.value) || 0;
        const minutes = parseInt(cdMinutesInput.value) || 0;
        const seconds = parseInt(cdSecondsInput.value) || 0;
        const initialDisplayTime = (hours * 3600 + minutes * 60 + seconds) * 1000;

        cdDisplay.textContent = formatCountdownTime(initialDisplayTime);
        
        setInputsDisabled(false);
        
        // Resetear UI botones
        cdStopBtn.classList.add('hidden');
        cdStartBtn.classList.remove('hidden');
        cdStartBtn.textContent = 'Iniciar';
        cdResetBtn.disabled = true;
    });

    // Sincronizar inputs con el display al cambiar
    [cdHoursInput, cdMinutesInput, cdSecondsInput].forEach(input => {
        input.addEventListener('input', () => {
            if (cdIsPaused && cdRemainingTime <= 0) { // Solo actualizar si no está corriendo
                const hours = parseInt(cdHoursInput.value) || 0;
                const minutes = parseInt(cdMinutesInput.value) || 0;
                const seconds = parseInt(cdSecondsInput.value) || 0;
                const displayTime = (hours * 3600 + minutes * 60 + seconds) * 1000;
                cdDisplay.textContent = formatCountdownTime(displayTime);
            }
        });
    });

});

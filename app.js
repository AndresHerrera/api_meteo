// Función principal para consultar el tiempo
async function consultarTiempo() {
    // Obtener valores de latitud, longitud y zona horaria
    const latitude = document.getElementById('latitude').value;
    const longitude = document.getElementById('longitude').value;
    const timezone = document.getElementById('timezone').value;

    // Validar que los campos no estén vacíos
    if (!latitude || !longitude) {
        mostrarError('Por favor, ingrese valores válidos para latitud y longitud.');
        return;
    }

    // Validar rango de coordenadas
    if (latitude < -90 || latitude > 90) {
        mostrarError('La latitud debe estar entre -90 y 90.');
        return;
    }

    if (longitude < -180 || longitude > 180) {
        mostrarError('La longitud debe estar entre -180 y 180.');
        return;
    }

    // Ocultar resultados anteriores y errores
    ocultarElementos();

    // Mostrar indicador de carga
    document.getElementById('loading').classList.remove('hidden');

    try {
        // Construir URL de la API
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,precipitation,precipitation_probability,et0_fao_evapotranspiration,wind_speed_10m&timezone=${timezone}`;

        // Realizar petición a la API
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`Error en la petición: ${response.status}`);
        }

        const data = await response.json();

        // Verificar que la respuesta tenga los datos esperados
        if (!data.current) {
            throw new Error('No se recibieron datos del tiempo.');
        }

        // Mostrar los datos
        mostrarDatos(data);

    } catch (error) {
        console.error('Error al consultar el tiempo:', error);
        mostrarError(`Error al obtener los datos: ${error.message}`);
    } finally {
        // Ocultar indicador de carga
        document.getElementById('loading').classList.add('hidden');
    }
}

// Función para mostrar los datos en la interfaz
function mostrarDatos(data) {
    const current = data.current;

    // Actualizar cada valor
    document.getElementById('temperatura').textContent = 
        current.temperature_2m !== null ? current.temperature_2m.toFixed(1) : 'N/A';

    document.getElementById('humedad').textContent = 
        current.relative_humidity_2m !== null ? current.relative_humidity_2m : 'N/A';

    document.getElementById('precipitacion').textContent = 
        current.precipitation !== null ? current.precipitation.toFixed(2) : 'N/A';

    document.getElementById('probabilidad-precipitacion').textContent = 
        current.precipitation_probability !== null ? current.precipitation_probability : 'N/A';

    document.getElementById('evapotranspiracion').textContent = 
        current.et0_fao_evapotranspiration !== null ? current.et0_fao_evapotranspiration.toFixed(2) : 'N/A';

    // Convertir velocidad del viento de m/s a km/h (si está en m/s)
    // La API puede devolver en diferentes unidades, verificamos si es necesario convertir
    let velocidadViento = current.wind_speed_10m;
    if (velocidadViento !== null && velocidadViento < 100) {
        // Asumimos que está en m/s si el valor es menor a 100
        velocidadViento = velocidadViento * 3.6; // Conversión a km/h
    }
    document.getElementById('velocidad-viento').textContent = 
        velocidadViento !== null ? velocidadViento.toFixed(1) : 'N/A';

    // Actualizar timestamp
    if (current.time) {
        const fecha = new Date(current.time);
        const fechaFormateada = fecha.toLocaleString('es-ES', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        document.getElementById('timestamp').textContent = fechaFormateada;
    }

    // Mostrar sección de resultados
    document.getElementById('resultados').classList.remove('hidden');
}

// Función para mostrar errores
function mostrarError(mensaje) {
    const errorDiv = document.getElementById('error');
    errorDiv.textContent = mensaje;
    errorDiv.classList.remove('hidden');
}

// Función para ocultar elementos
function ocultarElementos() {
    document.getElementById('error').classList.add('hidden');
    document.getElementById('resultados').classList.add('hidden');
}

// Permitir consultar con Enter en los campos de entrada
document.addEventListener('DOMContentLoaded', function() {
    const latitudeInput = document.getElementById('latitude');
    const longitudeInput = document.getElementById('longitude');

    latitudeInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            consultarTiempo();
        }
    });

    longitudeInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            consultarTiempo();
        }
    });
});


function generarProceso(ciclosUsar, procesosExistentes, random = Math.random) {
    const instrucciones = parseInt(ciclosUsar, 10);
    const id = (procesosExistentes + 1) * 1000;
    const estado = 0;
    const prioridad = Math.floor(random() * 3) + 1;
    const evento = Math.floor(random() * 3);
    const bloqueo = evento === 0 ? 0 : Math.floor(random() * (instrucciones - 30)) + 1;

    return {
        Id: id,
        Estado: estado,
        Prioridad: prioridad,
        Instrucciones: instrucciones,
        Bloqueo: bloqueo,
        Evento: evento
    };
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { generarProceso };
}

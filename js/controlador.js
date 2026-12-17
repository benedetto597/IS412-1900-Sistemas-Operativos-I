//Contador de procesos agregados
var bloquearAgregar = 0;

//Procesos generados en memoria
var procesosGenerados = [];

// TDA Procesos
var Nuevo = new LinkedList();
var Listo = new LinkedList();
var Ejecutando = new LinkedList();
var Bloqueado = new LinkedList();
var Finalizado = new LinkedList();

document.getElementById('ciclos-usar').value = 0;
document.getElementById('empezar-simulacion').disabled = true;

//Generación del proceso en memoria
function GenerarProceso() {
    let ciclosUsar = document.getElementById('ciclos-usar').value;
    let proceso = generarProceso(ciclosUsar, procesosGenerados.length);
    procesosGenerados.push(proceso);
    MostrarProceso(proceso.Id, proceso.Estado, proceso.Prioridad, proceso.Instrucciones, proceso.Bloqueo, proceso.Evento);
    //Agregar el nuevo proceso al TDA correspondiente
    Nuevo.add(proceso, proceso.Prioridad);
}

//Validación de input
function ValidarCiclos() {
    let valor = document.getElementById('ciclos-usar').value;
    if (valor <= 40 || valor > 999) {
        document.getElementById('texto-advertencia').innerHTML = `<p class="sim-warning-msg">Introduzca un valor mayor a 40 y menor que 999.</p>`;
    } else {
        document.getElementById('texto-advertencia').innerHTML = ``;
        GenerarProceso();
        //Bloquear botón si hay 10 procesos agregados
        if (bloquearAgregar == 10) {
            document.getElementById('agregar-proceso').disabled = true;
        }
        document.getElementById('empezar-simulacion').disabled = false;
    }
}

function MostrarProceso(id, estado, prioridad, instrucciones, bloqueo, evento) {
    //Agregar card con información del proceso
    let eventoBloqueo = "Ninguno";

    if (evento == 1) {
        eventoBloqueo = "E/S";
    }
    if (evento == 2) {
        eventoBloqueo = "Disco duro";
    }

    document.getElementById('procesos-cards').innerHTML +=
        `<article class="proc-card bg-white" id="proceso-${bloquearAgregar + 1}">
            <div class="proc-card__head">
                <span class="proc-card__index dk-num">Proceso ${bloquearAgregar + 1}</span>
                <span class="proc-card__state" id="proceso-${bloquearAgregar + 1}-estado">Nuevo</span>
            </div>
            <div id="myProgress-${bloquearAgregar + 1}" class="dk-meter proc-meter bg-transparent">
                <div id="myBar-${bloquearAgregar + 1}" class="proc-meter__bar bg-transparent"></div>
            </div>
            <dl class="proc-card__meta">
                <div class="proc-card__row"><dt>ID</dt><dd class="dk-num" id="id-${bloquearAgregar + 1}">${id}</dd></div>
                <div class="proc-card__row"><dt>Estado</dt><dd class="dk-num" id="estado-${bloquearAgregar + 1}">${estado}</dd></div>
                <div class="proc-card__row"><dt>Prioridad</dt><dd class="dk-num" id="prioridad-${bloquearAgregar + 1}">${prioridad}</dd></div>
                <div class="proc-card__row"><dt>Instrucciones</dt><dd class="dk-num">${instrucciones}</dd></div>
                <div class="proc-card__row"><dt>Instrucción de bloqueo</dt><dd class="dk-num">${bloqueo}</dd></div>
                <div class="proc-card__row"><dt>Evento</dt><dd>${eventoBloqueo}</dd></div>
            </dl>
        </article>
    `
    bloquearAgregar++;

}

function EmpezarSimulacion() {
    document.getElementById('agregar-proceso').disabled = true;
    document.getElementById('empezar-simulacion').disabled = true;
    AsignarProcesosListos();
    Simular();
  
}

//Pasar procesos de la lista enlazada de Nuevos a Listos
function AsignarProcesosListos() {
    let proceso = 1;
    let current = Nuevo.first;

    while (current.next) {
        document.getElementById(`proceso-${proceso}`).classList.remove('bg-white');
        document.getElementById(`proceso-${proceso}`).classList.add('bg-warning');
        document.getElementById(`proceso-${proceso}-estado`).innerHTML = `Listo`;
        document.getElementById(`estado-${proceso}`).innerHTML = `1`;
        current.value.Estado = 1;
        Listo.add(current.value, current.priority);
        Nuevo.delete();
        current = current.next;
        proceso++;
    }
    current.value.Estado = 1;
    Listo.add(current.value, current.priority);
    document.getElementById(`proceso-${proceso}`).classList.remove('bg-white');
    document.getElementById(`proceso-${proceso}`).classList.add('bg-warning');
    document.getElementById(`proceso-${proceso}-estado`).innerHTML = `Listo`;
    document.getElementById(`estado-${proceso}`).innerHTML = `1`;
}

//Arreglo donde se guardará el id de los procesos que se van ejecutando
var ejecutados = [];

// --------------------------------- Simulación --------------------------------- //
function Simular() {
    document.querySelector('#btn-accion button').style.display = 'none';
    let accion = setInterval(Simulacion, 3000);

    function Simulacion() {
        if (Finalizado.length() == bloquearAgregar) {
            document.getElementById('btn-accion').innerHTML = `
            <button type="button" class="dk-btn dk-btn--primary sim-btn-full" onclick="FinalizarSimulacion();">Finalizar</button>`;
            clearInterval(accion);
        } else {
            if (Listo.length() != 0) {

                let actual = Listo.first;
                for (let i = 0; i < Listo.length(); i++) {
                    let identificadorTexto = actual.value.Id.toString();
                    let identificador = identificadorTexto.substr(0, identificadorTexto.length - 3);
                    let proceso = parseInt(identificador);

                    if (ProcesosEjecutados() == true && actual.value.Prioridad != 3) {
                        actual.value.Prioridad++;
                        document.getElementById(`prioridad-${proceso}`).innerHTML = `${actual.value.Prioridad}`;
                    } else if (actual.value.Id + 5 == actual.value.Bloqueo + (proceso * 1000) || actual.value.Id + 4 == actual.value.Bloqueo + (proceso * 1000) || actual.value.Id + 3 == actual.value.Bloqueo + (proceso * 1000) || actual.value.Id + 2 == actual.value.Bloqueo + (proceso * 1000) || actual.value.Id + 1 == actual.value.Bloqueo + (proceso * 1000)) {
                        //Simular ejecución y Bloquear Proceso
                        Listo.deleteInPosotion(actual.value);
                        actual.value.Estado = 2;
                        Ejecutando.add(actual.value, actual.value.Prioridad);
                        Ejecutando.deleteInPosotion(actual.value);
                        let nuevoId = actual.value.Bloqueo + (proceso * 1000) - (actual.value.Id);
                        actual.value.Id = actual.value.Id + nuevoId;
                        ejecutados.push(actual.value.Id);
                        actual.value.Estado = 3;
                        Bloqueado.add(actual.value, actual.value.Prioridad);
                        BloquearProceso(proceso, actual.value.Id);
                    } else if (actual.value.Id + 5 > ((proceso * 1000) + actual.value.Instrucciones)) {
                        //Agregar a los finalizados
                        Listo.deleteInPosotion(actual.value);
                        actual.value.Estado = 2;
                        Ejecutando.add(actual.value, actual.value.Prioridad);
                        Ejecutando.deleteInPosotion(actual.value);
                        let nuevoId = actual.value.Instrucciones + (proceso * 1000) - (actual.value.Id);
                        actual.value.Id = actual.value.Id + nuevoId;
                        actual.value.Estado = 4;
                        Finalizado.add(actual.value, actual.value.Prioridad);
                        ejecutados.push(actual.value.Id);
                        FinalizarProceso(proceso, actual.value.Id);
                    } else {
                        Listo.deleteInPosotion(actual.value);
                        actual.value.Estado = 2;
                        Ejecutando.add(actual.value, actual.value.Prioridad);
                        Ejecutando.deleteInPosotion(actual.value);
                        actual.value.Id = actual.value.Id + 5;
                        actual.value.Estado = 1;
                        Listo.add(actual.value, actual.value.Prioridad);
                        ejecutados.push(actual.value.Id);
                        EjecutarProceso(proceso, actual.value.Id);
                    }
                    proceso++;
                    actual = actual.next;
                }
            }
            if (Bloqueado.length() != 0) {
                let current = Bloqueado.first;

                for (let j = 0; j < Bloqueado.length(); j++) {
                    let identificadorTexto = current.value.Id.toString();
                    let identificador = identificadorTexto.substr(0, identificadorTexto.length - 3);
                    let proceso = parseInt(identificador);
                    //Simular como sería el proceso Bloqueado
                    if (current.value.Evento == 1) {
                        if (current.value.Id + 5 > current.value.Bloqueo + 13 + (proceso * 1000)) {
                            Bloqueado.deleteInPosotion(current.value);
                            let nuevoId = (current.value.Bloqueo + 13 + (proceso * 1000)) - (current.value.Id);
                            current.value.Id = current.value.Id + nuevoId;
                            current.value.Estado = 1;
                            Listo.add(current.value, current.value.Prioridad);
                            DesbloquearProceso(proceso, current.value.Id);
                        } else {
                            current.value.Id = current.value.Id + 5;
                            ProcesoBloqueado(proceso, current.value.Id);
                        }

                    } else if (current.value.Evento == 2) {
                        if (current.value.Id + 5 > current.value.Bloqueo + 27 + (proceso * 1000)) {
                            Bloqueado.deleteInPosotion(current.value);
                            let nuevoId = (current.value.Bloqueo + 27 + (proceso * 1000)) - (current.value.Id);
                            current.value.Id = current.value.Id + nuevoId;
                            current.value.Estado = 1;
                            Listo.add(current.value, current.value.Prioridad);
                            DesbloquearProceso(proceso, current.value.Id);
                        } else {
                            current.value.Id = current.value.Id + 5;
                            ProcesoBloqueado(proceso, current.value.Id);
                        }

                    }
                    proceso++;
                    current = current.next;
                }
            }
        }
    }
}

//Detectar si un proceso se ha ejecutado 3 veces seguidas y bajarle la prioridad
function ProcesosEjecutados() {
    if (ejecutados[ejecutados.length - 1] && ejecutados[ejecutados.length - 2] && ejecutados[ejecutados.length - 3]) {
        if (parseInt((ejecutados[ejecutados.length - 1].toString()).substring(0, 1)) == parseInt((ejecutados[ejecutados.length - 2].toString()).substring(0, 1)) == parseInt((ejecutados[ejecutados.length - 3].toString()).substring(0, 1))) {
            return true;
        }
        return false;
    }
    return false;
}

//Simulación de ejecución de proceso
function EjecutarProceso(proceso, id) {
    var elem = document.getElementById(`myBar-${proceso}`);
    let width = 0;
    let accion = setInterval(Ejecutar, 20);

    function Ejecutar() {
        if (width == 100) {
            clearInterval(accion);
        } else if (width < 50) {
            document.getElementById(`myProgress-${proceso}`).classList.remove('bg-transparent');
            document.getElementById(`myBar-${proceso}`).classList.remove('bg-transparent');
            document.getElementById(`proceso-${proceso}`).classList.remove('bg-warning');
            document.getElementById(`proceso-${proceso}`).classList.add('bg-success');
            document.getElementById(`proceso-${proceso}-estado`).innerHTML = `Ejecutando`;
            document.getElementById(`estado-${proceso}`).innerHTML = `2`;
            width++;
            elem.style.width = (2 * width) + '%';
        } else {
            document.getElementById(`myProgress-${proceso}`).classList.add('bg-transparent');
            document.getElementById(`myBar-${proceso}`).classList.add('bg-transparent');
            document.getElementById(`proceso-${proceso}`).classList.remove('bg-success');
            document.getElementById(`proceso-${proceso}`).classList.add('bg-warning');
            document.getElementById(`proceso-${proceso}-estado`).innerHTML = `Listo`;
            document.getElementById(`estado-${proceso}`).innerHTML = `1`;
            document.getElementById(`id-${proceso}`).innerHTML = `${id}`;
            width++;
        }
    }

}

//Simulación de ejecución y finalización de un proceso
function FinalizarProceso(proceso, id) {
    var elem = document.getElementById(`myBar-${proceso}`);
    let width = 0;
    let accion = setInterval(Finalizar, 20);

    function Finalizar() {
        if (width == 100) {
            clearInterval(accion);
        } else if (width < 50) {
            document.getElementById(`myProgress-${proceso}`).classList.remove('bg-transparent');
            document.getElementById(`myBar-${proceso}`).classList.remove('bg-transparent');
            document.getElementById(`proceso-${proceso}`).classList.remove('bg-warning');
            document.getElementById(`proceso-${proceso}`).classList.add('bg-success');
            document.getElementById(`proceso-${proceso}-estado`).innerHTML = `Ejecutando`;
            document.getElementById(`estado-${proceso}`).innerHTML = `2`;
            width++;
            elem.style.width = (2 * width) + '%';
        } else {
            document.getElementById(`proceso-${proceso}`).classList.remove('bg-success');
            document.getElementById(`proceso-${proceso}`).classList.add('bg-dark');
            document.getElementById(`proceso-${proceso}-estado`).innerHTML = `Finalizado`;
            document.getElementById(`estado-${proceso}`).innerHTML = `4`;
            document.getElementById(`id-${proceso}`).innerHTML = `${id}`;
            document.getElementById(`myProgress-${proceso}`).classList.add('bg-transparent');
            document.getElementById(`myBar-${proceso}`).classList.add('bg-transparent');
            width++;
        }
    }

}

//Simulación de ejecución y Bloqueo de un proceso
function BloquearProceso(proceso, id) {
    var elem = document.getElementById(`myBar-${proceso}`);
    let width = 0;
    let accion = setInterval(Bloquear, 20);

    function Bloquear() {
        if (width == 100) {
            clearInterval(accion);
        } else if (width < 50) {
            document.getElementById(`myProgress-${proceso}`).classList.remove('bg-transparent');
            document.getElementById(`myBar-${proceso}`).classList.remove('bg-transparent');
            document.getElementById(`proceso-${proceso}`).classList.remove('bg-warning');
            document.getElementById(`proceso-${proceso}`).classList.add('bg-success');
            document.getElementById(`proceso-${proceso}-estado`).innerHTML = `Ejecutando`;
            document.getElementById(`estado-${proceso}`).innerHTML = `2`;
            width++;
            elem.style.width = (2 * width) + '%';
        } else {
            document.getElementById(`proceso-${proceso}`).classList.remove('bg-success');
            document.getElementById(`proceso-${proceso}`).classList.add('bg-danger');
            document.getElementById(`proceso-${proceso}-estado`).innerHTML = `Bloqueado`;
            document.getElementById(`estado-${proceso}`).innerHTML = `3`;
            document.getElementById(`id-${proceso}`).innerHTML = `${id}`;
            document.getElementById(`myProgress-${proceso}`).classList.add('bg-transparent');
            document.getElementById(`myBar-${proceso}`).classList.add('bg-transparent');
            width++;
        }
    }
}

//Simulación de desbloqueo de un proceso
function DesbloquearProceso(proceso, id) {
    var elem = document.getElementById(`myBar-${proceso}`);
    let width = 0;
    let accion = setInterval(Desbloquear, 20);

    function Desbloquear() {
        if (width == 100) {
            clearInterval(accion);
        } else if (width < 50) {
            width++;
            elem.style.width = (2 * width) + '%';
        } else {
            document.getElementById(`proceso-${proceso}`).classList.remove('bg-danger');
            document.getElementById(`proceso-${proceso}`).classList.add('bg-warning');
            document.getElementById(`proceso-${proceso}-estado`).innerHTML = `Listo`;
            document.getElementById(`estado-${proceso}`).innerHTML = `1`;
            document.getElementById(`id-${proceso}`).innerHTML = `${id}`;
            width++;

        }
    }
}

function ProcesoBloqueado(proceso, id) {
    var elem = document.getElementById(`myBar-${proceso}`);
    let width = 0;
    let accion = setInterval(frame, 20);

    function frame() {
        if (width == 100) {
            document.getElementById(`id-${proceso}`).innerHTML = `${id}`;
            clearInterval(accion);
        } else {
            width++;
            elem.style.width = (2 * width) + '%';
        }
    }

}

//Reinicio de procesos en memoria, botones y listas enlazadas
function FinalizarSimulacion() {
    document.getElementById('procesos-cards').innerHTML = ``;
    document.getElementById('agregar-proceso').disabled = false;
    procesosGenerados = [];
    document.getElementById('btn-accion').innerHTML = ``;
    document.getElementById('btn-accion').innerHTML = `
    <button id="empezar-simulacion" type="button" class="dk-btn dk-btn--primary sim-btn-full" disabled onclick="EmpezarSimulacion();">Empezar</button>`;
    bloquearAgregar = 0;
    ejecutados = [];
    LimpiarListas();
}

//Borrado de nodos de listas enlazadas
function LimpiarListas(){
    while (Nuevo.length() > 0) {
        Nuevo.delete();
    }

    while (Listo.length() > 0) {
        Listo.delete();
    }

    while (Ejecutando.length() > 0) {
        Ejecutando.delete();
    }

    while (Bloqueado.length() > 0) {
        Bloqueado.delete();
    }

    while (Finalizado.length() > 0) {
        Finalizado.delete();
    }
}

// ---------------- Nodo de lista enlazada tipo cola ---------------- //
function Node(value, priority) {
    this.value = value;
    this.priority = priority;
    this.next = null;
}

// ------------------- Lista enlazada tipo cola ------------------- //
function LinkedList() {
    this.first = null;
    this.add = LinkedListAdd;
    this.delete = LinkedListDelete;
    this.length = LinkedListLenght;
    this.deleteInPosotion = LinkedListDeleteInPosition;
}

// ---------------------- Agregar a la lista enlazada por prioridad ---------------------- //
function LinkedListAdd(value, newPriority) {
    if (!this.first) {
        this.first = new Node(value, newPriority)
        return true;
    } else {
        if (this.first.priority > newPriority) {
            stack = this.first;
            this.first = new Node(value, newPriority);
            this.first.next = stack;
        } else {
            prev = this.first;
            current = prev.next;
            while (current) {
                if (current.priority > newPriority) {
                    prev.next = new Node(value, newPriority);
                    prev.next.next = current;
                    return true;
                }
                prev = current;
                current = prev.next;
            }
            prev.next = new Node(value, newPriority);
            return true;
        }

    }
    return false;
}

function LinkedListDelete() {
    if (!this.first) {
        return false;
    } else {
        current = this.first;
        this.first = this.first.next;
        return true;
    }
}

function LinkedListDeleteInPosition(value) {
    prev = null;
    current = this.first;
    if (this.first == null) {
        return false;
    } else {
        while (current.value != value && current.next != null) {
            prev = current;
            current = current.next;
        }

        if (current.value == value) {
            if (current == this.first) {
                if (current.next == null) {
                    this.first = null;
                } else {
                    this.first = current.next;
                }
            } else {
                if (current.next == null) {
                    prev.next = null;
                } else {
                    prev.next = current.next;
                }

            }

        }

    }

}

function LinkedListLenght() {
    count = 0;
    current = this.first;
    while (current) {
        count++;
        current = current.next;
    }
    return count;
}

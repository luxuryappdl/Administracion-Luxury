
/* =========================================================
   DL LUXURY
   ADMINISTRACIÓN - PERFUMES

   SUPABASE + STORAGE

   TABLA:
   productos

   CATEGORÍA:
   Perfumes = categoria_id 4

   BUCKET:
   productos

   CARPETA:
   perfume

   FUNCIONES:
   - Agregar perfumes
   - Editar perfumes
   - Eliminar perfumes
   - Subir imágenes
   - Activar / desactivar descuentos
   - Calcular precio final
========================================================= */

document.addEventListener("DOMContentLoaded", async function () {

    "use strict";

    /* =====================================================
       SUPABASE
    ====================================================== */

    const SUPABASE_URL =
        "https://brnyvkqwkosgtpugxcge.supabase.co";

    const SUPABASE_KEY =
        "sb_publishable_Qdae9GUtmuosAPP4kemF3A_Vr4HFo0n";

    const supabaseClient =
        window.supabase.createClient(
            SUPABASE_URL,
            SUPABASE_KEY
        );


    /* =====================================================
       CONFIGURACIÓN
    ====================================================== */

    const TABLA = "productos";

    const CATEGORIA_PERFUMES = 4;

    const BUCKET = "productos";

    const CARPETA = "perfume";


    /* =====================================================
       ELEMENTOS DEL DOM
    ====================================================== */

    const productosPerfumes =
        document.getElementById("productosPerfumes");

    const modalProducto =
        document.getElementById("modalProducto");

    const formulario =
        document.getElementById("formProducto");

    const tituloModal =
        document.getElementById("tituloModal");

    const inputImagen =
        document.getElementById("imagenProducto");

    const vistaPrevia =
        document.getElementById("vistaPrevia");

    const inputNombre =
        document.getElementById("nombreProducto");

    const inputDescripcion =
        document.getElementById("descripcionProducto");

    const inputGenero =
        document.getElementById("generoProducto");

    const inputPrecio =
        document.getElementById("precioProducto");

    const inputStock =
        document.getElementById("stockProducto");


    /* =====================================================
       DESCUENTOS
    ====================================================== */

    const activarDescuento =
        document.getElementById("activarDescuento");

    const campoDescuento =
        document.getElementById("campoDescuento");

    const inputDescuento =
        document.getElementById("descuentoProducto");

    const textoPrecioDescuento =
        document.getElementById("precioConDescuento");


    /* =====================================================
       VARIABLES
    ====================================================== */

    let editandoId = null;

    let imagenActual = null;


    /* =====================================================
       FORMATEAR PRECIO
    ====================================================== */

    function formatearPrecio(valor) {

        return Number(valor || 0).toLocaleString("es-GT", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }


    /* =====================================================
       CALCULAR PRECIO FINAL
    ====================================================== */

    function calcularPrecioFinal(precio, descuento) {

        const precioOriginal =
            Number(precio) || 0;

        const porcentaje =
            Number(descuento) || 0;

        if (porcentaje <= 0) {

            return Number(
                precioOriginal.toFixed(2)
            );
        }

        return Number(
            (
                precioOriginal -
                (precioOriginal * porcentaje / 100)
            ).toFixed(2)
        );
    }


    /* =====================================================
       CONFIGURAR DESCUENTO
    ====================================================== */

    function configurarDescuento() {

        if (
            !activarDescuento ||
            !campoDescuento ||
            !inputDescuento ||
            !inputPrecio
        ) {

            console.warn(
                "No se encontraron todos los elementos de descuentos."
            );

            return;
        }


        activarDescuento.addEventListener(
            "change",
            function () {

                campoDescuento.hidden =
                    !activarDescuento.checked;

                if (activarDescuento.checked) {

                    inputDescuento.focus();

                } else {

                    inputDescuento.value = "";
                }

                actualizarPrecioDescuento();
            }
        );


        inputPrecio.addEventListener(
            "input",
            actualizarPrecioDescuento
        );


        inputDescuento.addEventListener(
            "input",
            actualizarPrecioDescuento
        );


        actualizarPrecioDescuento();
    }


    /* =====================================================
       ACTUALIZAR PRECIO CON DESCUENTO
    ====================================================== */

    function actualizarPrecioDescuento() {

        if (!textoPrecioDescuento) {
            return;
        }


        const precio =
            Number(inputPrecio?.value) || 0;

        const descuento =
            Number(inputDescuento?.value) || 0;


        if (!activarDescuento?.checked) {

            textoPrecioDescuento.textContent =
                "El precio descontado se calculará automáticamente.";

            return;
        }


        if (precio <= 0) {

            textoPrecioDescuento.textContent =
                "Ingresa primero el precio del producto.";

            return;
        }


        if (
            descuento < 1 ||
            descuento > 99
        ) {

            textoPrecioDescuento.textContent =
                "El descuento debe estar entre 1 y 99%.";

            return;
        }


        const precioFinal =
            calcularPrecioFinal(
                precio,
                descuento
            );


        textoPrecioDescuento.textContent =
            `Precio original: Q${formatearPrecio(precio)} | Precio con descuento: Q${formatearPrecio(precioFinal)}`;
    }


    /* =====================================================
       RESTABLECER DESCUENTO
    ====================================================== */

    function restablecerDescuento() {

        if (activarDescuento) {
            activarDescuento.checked = false;
        }

        if (campoDescuento) {
            campoDescuento.hidden = true;
        }

        if (inputDescuento) {
            inputDescuento.value = "";
        }

        if (textoPrecioDescuento) {

            textoPrecioDescuento.textContent =
                "El precio descontado se calculará automáticamente.";
        }
    }


    /* =====================================================
       CARGAR PERFUMES
    ====================================================== */

    async function cargarPerfumes() {

        if (!productosPerfumes) {

            console.error(
                "No existe #productosPerfumes en el HTML."
            );

            return;
        }


        productosPerfumes.innerHTML = `
            <div class="sin-productos">

                <i class="fa-solid fa-spinner fa-spin"></i>

                <h3>
                    Cargando Perfumes...
                </h3>

                <p>
                    Conectando con Supabase...
                </p>

            </div>
        `;


        try {

            const {
                data,
                error
            } = await supabaseClient
                .from(TABLA)
                .select("*")
                .eq(
                    "categoria_id",
                    CATEGORIA_PERFUMES
                )
                .order(
                    "id",
                    {
                        ascending: false
                    }
                );


            if (error) {
                throw error;
            }


            const perfumes = (data || [])
                .filter(
                    producto =>
                        Number(producto.categoria_id) ===
                        CATEGORIA_PERFUMES
                );


            console.log(
                "Perfumes cargados:",
                perfumes
            );


            renderizarPerfumes(perfumes);

        } catch (error) {

            console.error(
                "Error cargando perfumes:",
                error
            );


            productosPerfumes.innerHTML = `
                <div class="sin-productos">

                    <i class="fa-solid fa-triangle-exclamation"></i>

                    <h3>
                        Error al cargar los perfumes
                    </h3>

                    <p>
                        ${escaparHTML(
                error.message ||
                "No fue posible conectar con Supabase."
            )}
                    </p>

                </div>
            `;
        }
    }


    /* =====================================================
       RENDERIZAR PERFUMES
    ====================================================== */

    function renderizarPerfumes(productos) {

        if (!productos.length) {

            productosPerfumes.innerHTML = `
                <div class="sin-productos">

                    <i class="fa-solid fa-spray-can-sparkles"></i>

                    <h3>
                        No hay perfumes
                    </h3>

                    <p>
                        Agrega tu primer perfume.
                    </p>

                </div>
            `;

            return;
        }


        productosPerfumes.innerHTML =
            productos
                .map(producto => {

                    const imagen =
                        obtenerImagen(
                            producto.imagen
                        );

                    const genero =
                        normalizarGenero(
                            producto.genero
                        );

                    const generoTexto =
                        obtenerTextoGenero(
                            genero
                        );

                    const nombre =
                        escaparHTML(
                            producto.nombre ||
                            "Sin nombre"
                        );

                    const descripcion =
                        escaparHTML(
                            producto.descripcion ||
                            ""
                        );

                    const precio =
                        Number(
                            producto.precio || 0
                        );

                    const stock =
                        Number(
                            producto.stock || 0
                        );


                    return `
                        <article
                            class="producto-card"
                        >

                            <div class="producto-imagen-container">

                                ${imagen
                            ?
                            `
                                        <img
                                            src="${imagen}"
                                            alt="${nombre}"
                                            class="producto-imagen"
                                        >
                                    `
                            :
                            `
                                        <div class="sin-imagen">

                                            <i class="fa-solid fa-spray-can-sparkles"></i>

                                        </div>
                                    `
                        }

                            </div>


                            <div class="producto-info">

                                <span class="producto-genero">
                                    ${generoTexto}
                                </span>


                                <h3 class="producto-nombre">
                                    ${nombre}
                                </h3>


                                ${descripcion
                            ?
                            `
                                        <p class="producto-descripcion">
                                            ${descripcion}
                                        </p>
                                    `
                            :
                            ""
                        }


                                <div class="producto-precio">
                                    Q${formatearPrecio(precio)}
                                </div>


                                <div class="producto-stock">

                                    Stock:

                                    <strong>
                                        ${stock}
                                    </strong>

                                </div>


                                <div class="producto-acciones">

                                    <button
                                        type="button"
                                        class="btn-editar"
                                        onclick="editarPerfume(${Number(producto.id)})"
                                    >

                                        <i class="fa-solid fa-pen"></i>

                                        Editar

                                    </button>


                                    <button
                                        type="button"
                                        class="btn-eliminar"
                                        onclick="eliminarPerfume(${Number(producto.id)})"
                                    >

                                        <i class="fa-solid fa-trash"></i>

                                        Eliminar

                                    </button>

                                </div>

                            </div>

                        </article>
                    `;
                })
                .join("");
    }


    /* =====================================================
       OBTENER IMAGEN
    ====================================================== */

    function obtenerImagen(imagen) {

        if (!imagen) {
            return "";
        }


        if (
            imagen.startsWith("http://") ||
            imagen.startsWith("https://")
        ) {

            return imagen;
        }


        let ruta =
            String(imagen)
                .replace(/^\/+/, "");


        if (
            ruta.startsWith(
                BUCKET + "/"
            )
        ) {

            ruta =
                ruta.substring(
                    BUCKET.length + 1
                );
        }


        const {
            data
        } = supabaseClient
            .storage
            .from(BUCKET)
            .getPublicUrl(ruta);


        return data?.publicUrl || "";
    }


    /* =====================================================
       NORMALIZAR GÉNERO
    ====================================================== */

    function normalizarGenero(genero) {

        const valor =
            String(genero || "")
                .trim()
                .toLowerCase();


        if (
            valor === "hombre" ||
            valor === "mujer" ||
            valor === "unisex"
        ) {

            return valor;
        }


        return "unisex";
    }


    /* =====================================================
       TEXTO DEL GÉNERO
    ====================================================== */

    function obtenerTextoGenero(genero) {

        switch (genero) {

            case "hombre":
                return "Hombre";

            case "mujer":
                return "Mujer";

            case "unisex":
                return "Unisex";

            default:
                return "Unisex";
        }
    }


    /* =====================================================
       ABRIR MODAL
    ====================================================== */

    window.abrirModal =
        function () {

            editandoId = null;

            imagenActual = null;


            if (tituloModal) {

                tituloModal.textContent =
                    "Agregar Perfume";
            }


            if (formulario) {
                formulario.reset();
            }


            if (inputGenero) {

                inputGenero.value =
                    "unisex";
            }


            restablecerDescuento();


            if (vistaPrevia) {

                vistaPrevia.innerHTML = `
                    <i class="fa-solid fa-image"></i>

                    <p>
                        Vista previa
                    </p>
                `;
            }


            if (inputImagen) {

                inputImagen.value = "";
            }


            if (modalProducto) {

                modalProducto.classList.add(
                    "activo"
                );
            }
        };


    /* =====================================================
       CERRAR MODAL
    ====================================================== */

    window.cerrarModal =
        function () {

            if (modalProducto) {

                modalProducto.classList.remove(
                    "activo"
                );
            }


            editandoId = null;

            imagenActual = null;


            if (formulario) {
                formulario.reset();
            }


            if (inputGenero) {

                inputGenero.value =
                    "unisex";
            }


            restablecerDescuento();


            if (vistaPrevia) {

                vistaPrevia.innerHTML = `
                    <i class="fa-solid fa-image"></i>

                    <p>
                        Vista previa
                    </p>
                `;
            }


            if (inputImagen) {

                inputImagen.value = "";
            }
        };


    /* =====================================================
       VISTA PREVIA DE IMAGEN
    ====================================================== */

    if (inputImagen) {

        inputImagen.addEventListener(
            "change",
            function () {

                const archivo =
                    this.files?.[0];


                if (!archivo) {
                    return;
                }


                if (
                    !archivo.type.startsWith("image/")
                ) {

                    alert(
                        "Selecciona una imagen válida."
                    );

                    this.value = "";

                    return;
                }


                const lector =
                    new FileReader();


                lector.onload =
                    function (evento) {

                        if (!vistaPrevia) {
                            return;
                        }


                        vistaPrevia.innerHTML = `
                            <img
                                src="${evento.target.result}"
                                alt="Vista previa"
                            >
                        `;
                    };


                lector.readAsDataURL(
                    archivo
                );
            }
        );
    }


    /* =====================================================
       GUARDAR PERFUME
    ====================================================== */

    async function guardarProducto() {

        const nombre =
            inputNombre?.value.trim() || "";


        const descripcion =
            inputDescripcion?.value.trim() || "";


        let genero =
            inputGenero?.value || "unisex";


        const precio =
            Number(inputPrecio?.value);


        const stock =
            Number(inputStock?.value);


        /* ================================================
           DESCUENTO
        ================================================= */

        const descuentoActivo =
            activarDescuento?.checked || false;


        const descuento =
            descuentoActivo
                ? Number(inputDescuento?.value)
                : 0;


        /* ================================================
           VALIDAR GÉNERO
        ================================================= */

        genero =
            normalizarGenero(genero);


        /* ================================================
           VALIDAR NOMBRE
        ================================================= */

        if (!nombre) {

            alert(
                "Ingresa el nombre del perfume."
            );

            inputNombre?.focus();

            return;
        }


        /* ================================================
           VALIDAR PRECIO
        ================================================= */

        if (
            inputPrecio?.value.trim() === "" ||
            !Number.isFinite(precio) ||
            precio < 0
        ) {

            alert(
                "Ingresa un precio válido."
            );

            inputPrecio?.focus();

            return;
        }


        /* ================================================
           VALIDAR STOCK
        ================================================= */

        if (
            inputStock?.value.trim() === "" ||
            !Number.isInteger(stock) ||
            stock < 0
        ) {

            alert(
                "Ingresa una cantidad de stock válida."
            );

            inputStock?.focus();

            return;
        }


        /* ================================================
           VALIDAR DESCUENTO
        ================================================= */

        if (descuentoActivo) {

            if (
                !Number.isFinite(descuento) ||
                descuento < 1 ||
                descuento > 99
            ) {

                alert(
                    "El descuento debe estar entre 1 y 99%."
                );

                inputDescuento?.focus();

                return;
            }
        }


        /* ================================================
           CALCULAR PRECIO FINAL
        ================================================= */

        const precioFinal =
            descuentoActivo
                ? calcularPrecioFinal(
                    precio,
                    descuento
                )
                : Number(precio.toFixed(2));


        /* ================================================
           BOTÓN
        ================================================= */

        const botonGuardar =
            document.querySelector(
                "#formProducto button[type='submit']"
            );


        const textoOriginal =
            botonGuardar?.innerHTML || "";


        if (botonGuardar) {

            botonGuardar.disabled = true;

            botonGuardar.innerHTML = `
                <i class="fa-solid fa-spinner fa-spin"></i>
                Guardando...
            `;
        }


        let nuevaImagenSubida = null;


        try {

            /* ============================================
               IMAGEN
            ============================================ */

            let rutaImagen =
                imagenActual;


            if (
                inputImagen?.files?.length
            ) {

                const archivo =
                    inputImagen.files[0];


                const extension =
                    obtenerExtension(
                        archivo.name
                    );


                const nombreArchivo =
                    `perfume_${Date.now()}_${Math.random()
                        .toString(36)
                        .substring(2, 8)}.${extension}`;


                const ruta =
                    `${CARPETA}/${nombreArchivo}`;


                const {
                    error: errorUpload
                } =
                    await supabaseClient
                        .storage
                        .from(BUCKET)
                        .upload(
                            ruta,
                            archivo,
                            {
                                cacheControl: "3600",
                                upsert: false
                            }
                        );


                if (errorUpload) {
                    throw errorUpload;
                }


                rutaImagen = ruta;

                nuevaImagenSubida = ruta;
            }


            /* ============================================
               DATOS DEL PRODUCTO
            ============================================ */

            const datosProducto = {

                nombre:
                    nombre,

                descripcion:
                    descripcion,

                genero:
                    genero,

                precio:
                    precio,

                descuento:
                    descuentoActivo
                        ? descuento
                        : 0,

                precio_final:
                    precioFinal,

                stock:
                    stock,

                categoria_id:
                    CATEGORIA_PERFUMES
            };


            /* ============================================
               EDITAR PERFUME
            ============================================ */

            if (editandoId) {

                if (
                    inputImagen?.files?.length &&
                    rutaImagen
                ) {

                    datosProducto.imagen =
                        rutaImagen;
                }


                const {
                    error
                } =
                    await supabaseClient
                        .from(TABLA)
                        .update(
                            datosProducto
                        )
                        .eq(
                            "id",
                            editandoId
                        )
                        .eq(
                            "categoria_id",
                            CATEGORIA_PERFUMES
                        );


                if (error) {
                    throw error;
                }


                /* ========================================
                   ELIMINAR IMAGEN ANTERIOR
                   SOLO DESPUÉS DE ACTUALIZAR
                ======================================== */

                if (
                    nuevaImagenSubida &&
                    imagenActual
                ) {

                    await eliminarImagenStorage(
                        imagenActual
                    );
                }


                alert(
                    "Perfume actualizado correctamente."
                );
            }


            /* ============================================
               AGREGAR PERFUME
            ============================================ */

            else {

                datosProducto.imagen =
                    rutaImagen;

                datosProducto.activo =
                    true;


                const {
                    error
                } =
                    await supabaseClient
                        .from(TABLA)
                        .insert(
                            datosProducto
                        );


                if (error) {
                    throw error;
                }


                alert(
                    "Perfume agregado correctamente."
                );
            }


            /* ============================================
               CERRAR Y RECARGAR
            ============================================ */

            cerrarModal();

            await cargarPerfumes();

        } catch (error) {

            /* ============================================
               ELIMINAR IMAGEN NUEVA SI FALLÓ EL GUARDADO
            ============================================ */

            if (nuevaImagenSubida) {

                await eliminarImagenStorage(
                    nuevaImagenSubida
                );
            }


            console.error(
                "Error guardando perfume:",
                error
            );


            alert(
                "No se pudo guardar el perfume.\n\n" +
                (
                    error.message ||
                    "Error desconocido."
                )
            );

        } finally {

            if (botonGuardar) {

                botonGuardar.disabled = false;

                botonGuardar.innerHTML =
                    textoOriginal;
            }
        }
    }


    /* =====================================================
       COMPATIBILIDAD CON HTML
    ====================================================== */

    window.guardarPerfume =
        function () {

            guardarProducto();
        };


    /* =====================================================
       EDITAR PERFUME
    ====================================================== */

    window.editarPerfume =
        async function (id) {

            try {

                const {
                    data,
                    error
                } =
                    await supabaseClient
                        .from(TABLA)
                        .select("*")
                        .eq(
                            "id",
                            id
                        )
                        .eq(
                            "categoria_id",
                            CATEGORIA_PERFUMES
                        )
                        .single();


                if (error) {
                    throw error;
                }


                if (!data) {

                    alert(
                        "No se encontró el perfume."
                    );

                    return;
                }


                editandoId =
                    data.id;


                imagenActual =
                    data.imagen || null;


                /* ============================================
                   TÍTULO
                ============================================ */

                if (tituloModal) {

                    tituloModal.textContent =
                        "Editar Perfume";
                }


                /* ============================================
                   DATOS
                ============================================ */

                if (inputNombre) {

                    inputNombre.value =
                        data.nombre || "";
                }


                if (inputDescripcion) {

                    inputDescripcion.value =
                        data.descripcion || "";
                }


                if (inputGenero) {

                    inputGenero.value =
                        normalizarGenero(
                            data.genero
                        );
                }


                if (inputPrecio) {

                    inputPrecio.value =
                        data.precio ?? "";
                }


                if (inputStock) {

                    inputStock.value =
                        data.stock ?? "";
                }


                /* ============================================
                   RECUPERAR DESCUENTO
                ============================================ */

                const descuentoGuardado =
                    Number(data.descuento) || 0;


                if (activarDescuento) {

                    activarDescuento.checked =
                        descuentoGuardado > 0;
                }


                if (campoDescuento) {

                    campoDescuento.hidden =
                        descuentoGuardado <= 0;
                }


                if (inputDescuento) {

                    inputDescuento.value =
                        descuentoGuardado > 0
                            ? descuentoGuardado
                            : "";
                }


                actualizarPrecioDescuento();


                /* ============================================
                   LIMPIAR INPUT IMAGEN
                ============================================ */

                if (inputImagen) {

                    inputImagen.value = "";
                }


                /* ============================================
                   MOSTRAR IMAGEN ACTUAL
                ============================================ */

                if (
                    vistaPrevia &&
                    data.imagen
                ) {

                    const imagen =
                        obtenerImagen(
                            data.imagen
                        );


                    if (imagen) {

                        vistaPrevia.innerHTML = `
                            <img
                                src="${imagen}"
                                alt="${escaparHTML(
                            data.nombre ||
                            "Perfume"
                        )}"
                            >
                        `;

                    } else {

                        vistaPrevia.innerHTML = `
                            <i class="fa-solid fa-image"></i>

                            <p>
                                Sin imagen
                            </p>
                        `;
                    }

                } else if (vistaPrevia) {

                    vistaPrevia.innerHTML = `
                        <i class="fa-solid fa-image"></i>

                        <p>
                            Sin imagen
                        </p>
                    `;
                }


                /* ============================================
                   ABRIR MODAL
                ============================================ */

                if (modalProducto) {

                    modalProducto.classList.add(
                        "activo"
                    );
                }

            } catch (error) {

                console.error(
                    "Error obteniendo perfume:",
                    error
                );


                alert(
                    "No se pudo cargar el perfume.\n\n" +
                    (
                        error.message ||
                        "Error desconocido."
                    )
                );
            }
        };


    /* =====================================================
       ELIMINAR PERFUME
    ====================================================== */

    window.eliminarPerfume =
        async function (id) {

            const confirmar =
                confirm(
                    "¿Seguro que deseas eliminar este perfume?\n\n" +
                    "Esta acción no se puede deshacer."
                );


            if (!confirmar) {
                return;
            }


            try {

                /* ============================================
                   OBTENER PRODUCTO
                ============================================ */

                const {
                    data: producto,
                    error: errorBusqueda
                } =
                    await supabaseClient
                        .from(TABLA)
                        .select("*")
                        .eq(
                            "id",
                            id
                        )
                        .eq(
                            "categoria_id",
                            CATEGORIA_PERFUMES
                        )
                        .single();


                if (errorBusqueda) {
                    throw errorBusqueda;
                }


                if (!producto) {

                    alert(
                        "El perfume no existe."
                    );

                    return;
                }


                /* ============================================
                   ELIMINAR REGISTRO
                ============================================ */

                const {
                    error: errorEliminar
                } =
                    await supabaseClient
                        .from(TABLA)
                        .delete()
                        .eq(
                            "id",
                            id
                        )
                        .eq(
                            "categoria_id",
                            CATEGORIA_PERFUMES
                        );


                if (errorEliminar) {
                    throw errorEliminar;
                }


                /* ============================================
                   ELIMINAR IMAGEN
                ============================================ */

                if (producto.imagen) {

                    await eliminarImagenStorage(
                        producto.imagen
                    );
                }


                alert(
                    "Perfume eliminado correctamente."
                );


                await cargarPerfumes();

            } catch (error) {

                console.error(
                    "Error eliminando perfume:",
                    error
                );


                alert(
                    "No se pudo eliminar el perfume.\n\n" +
                    (
                        error.message ||
                        "Error desconocido."
                    )
                );
            }
        };


    /* =====================================================
       ELIMINAR IMAGEN DE STORAGE
    ====================================================== */

    async function eliminarImagenStorage(imagen) {

        if (!imagen) {
            return;
        }


        let ruta =
            String(imagen);


        if (
            imagen.startsWith("http://") ||
            imagen.startsWith("https://")
        ) {

            const marcador =
                `/storage/v1/object/public/${BUCKET}/`;


            const posicion =
                imagen.indexOf(
                    marcador
                );


            if (posicion !== -1) {

                ruta =
                    imagen.substring(
                        posicion + marcador.length
                    );

            } else {

                return;
            }
        }


        ruta =
            ruta.replace(
                /^\/+/,
                ""
            );


        if (
            ruta.startsWith(
                BUCKET + "/"
            )
        ) {

            ruta =
                ruta.substring(
                    BUCKET.length + 1
                );
        }


        if (!ruta) {
            return;
        }


        /* SOLO BORRAR DENTRO DE perfume/ */

        if (
            !ruta.startsWith(
                CARPETA + "/"
            )
        ) {

            console.warn(
                "Imagen fuera de la carpeta perfume:",
                ruta
            );

            return;
        }


        try {

            const {
                error
            } =
                await supabaseClient
                    .storage
                    .from(BUCKET)
                    .remove([
                        ruta
                    ]);


            if (error) {

                console.warn(
                    "No se pudo eliminar la imagen:",
                    error
                );
            }

        } catch (error) {

            console.warn(
                "Error eliminando imagen:",
                error
            );
        }
    }


    /* =====================================================
       OBTENER EXTENSIÓN
    ====================================================== */

    function obtenerExtension(nombreArchivo) {

        const nombre =
            String(
                nombreArchivo || ""
            ).toLowerCase();


        const partes =
            nombre.split(".");


        if (
            partes.length < 2
        ) {

            return "jpg";
        }


        const extension =
            partes.pop();


        const extensionesPermitidas = [
            "jpg",
            "jpeg",
            "png",
            "webp"
        ];


        if (
            !extensionesPermitidas.includes(
                extension
            )
        ) {

            return "jpg";
        }


        return extension;
    }


    /* =====================================================
       ESCAPAR HTML
    ====================================================== */

    function escaparHTML(texto) {

        return String(
            texto ?? ""
        )
            .replace(
                /&/g,
                "&amp;"
            )
            .replace(
                /</g,
                "&lt;"
            )
            .replace(
                />/g,
                "&gt;"
            )
            .replace(
                /"/g,
                "&quot;"
            )
            .replace(
                /'/g,
                "&#039;"
            );
    }


    /* =====================================================
       CERRAR MODAL AL HACER CLICK AFUERA
    ====================================================== */

    if (modalProducto) {

        modalProducto.addEventListener(
            "click",
            function (evento) {

                if (
                    evento.target === modalProducto
                ) {

                    cerrarModal();
                }
            }
        );
    }


    /* =====================================================
       ESC PARA CERRAR MODAL
    ====================================================== */

    document.addEventListener(
        "keydown",
        function (evento) {

            if (
                evento.key === "Escape" &&
                modalProducto?.classList.contains(
                    "activo"
                )
            ) {

                cerrarModal();
            }
        }
    );


    /* =====================================================
       FORMULARIO
    ====================================================== */

    if (formulario) {

        formulario.addEventListener(
            "submit",
            function (evento) {

                evento.preventDefault();

                guardarProducto();
            }
        );
    }


    /* =====================================================
       INICIALIZACIÓN
    ====================================================== */

    configurarDescuento();

    await cargarPerfumes();

});

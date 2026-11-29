
/* =========================================================
   DL LUXURY

   ADMINISTRACIÓN - ACCESORIOS

   SUPABASE + STORAGE

   TABLA:
   productos

   CATEGORÍA:
   Accesorios = categoria_id 5

   BUCKET:
   productos

   CARPETA:
   accesorios

   DESCUENTOS:
   - descuento
   - precio_final

   IMPORTANTE:
   ACCESORIOS SE MANEJA EXCLUSIVAMENTE AQUÍ.

   NO USA:
   - localStorage
   - sessionStorage
========================================================= */

document.addEventListener("DOMContentLoaded", async function () {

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

    const CATEGORIA_ACCESORIOS = 5;

    const BUCKET = "productos";

    const CARPETA = "accesorios";


    /* =====================================================
       ELEMENTOS DEL DOM
    ====================================================== */

    const productosAccesorios =
        document.getElementById("productosAccesorios");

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
       ELEMENTOS DE DESCUENTO
    ====================================================== */

    const activarDescuento =
        document.getElementById("activarDescuento");

    const campoDescuento =
        document.getElementById("campoDescuento");

    const inputDescuento =
        document.getElementById("descuentoProducto");

    const precioConDescuento =
        document.getElementById("precioConDescuento");


    /* =====================================================
       VARIABLES
    ====================================================== */

    let editandoId = null;

    let imagenActual = null;


    /* =====================================================
       CONFIGURAR DESCUENTOS
    ====================================================== */

    function configurarDescuento() {

        if (activarDescuento && campoDescuento) {

            activarDescuento.addEventListener(
                "change",
                function () {

                    campoDescuento.hidden =
                        !this.checked;

                    if (
                        !this.checked &&
                        inputDescuento
                    ) {

                        inputDescuento.value = "";
                    }

                    actualizarPrecioDescuento();
                }
            );
        }


        if (inputPrecio) {

            inputPrecio.addEventListener(
                "input",
                actualizarPrecioDescuento
            );
        }


        if (inputDescuento) {

            inputDescuento.addEventListener(
                "input",
                actualizarPrecioDescuento
            );
        }
    }


    /* =====================================================
       ACTUALIZAR PRECIO CON DESCUENTO
    ====================================================== */

    function actualizarPrecioDescuento() {

        if (!activarDescuento?.checked) {

            if (precioConDescuento) {

                precioConDescuento.textContent =
                    "El producto no tiene descuento.";
            }

            return;
        }


        const precio =
            Number(inputPrecio?.value);

        const descuento =
            Number(inputDescuento?.value);


        if (
            !Number.isFinite(precio) ||
            precio < 0 ||
            inputPrecio?.value.trim() === "" ||
            !Number.isFinite(descuento) ||
            descuento < 1 ||
            descuento > 99 ||
            inputDescuento?.value.trim() === ""
        ) {

            if (precioConDescuento) {

                precioConDescuento.textContent =
                    "Ingresa un precio y descuento válidos.";
            }

            return;
        }


        const precioFinal =
            precio - (precio * descuento / 100);


        if (precioConDescuento) {

            precioConDescuento.textContent =
                `Precio original: Q${precio.toFixed(2)} | ` +
                `Precio con descuento: Q${precioFinal.toFixed(2)}`;
        }
    }


    /* =====================================================
       CARGAR ACCESORIOS
    ====================================================== */

    async function cargarAccesorios() {

        if (!productosAccesorios) {

            console.error(
                "No existe #productosAccesorios en el HTML."
            );

            return;
        }


        productosAccesorios.innerHTML = `
            <div class="sin-productos">

                <i class="fa-solid fa-spinner fa-spin"></i>

                <h3>
                    Cargando accesorios...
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
                    CATEGORIA_ACCESORIOS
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


            const accesorios =
                (data || []).filter(
                    producto =>
                        Number(producto.categoria_id) ===
                        CATEGORIA_ACCESORIOS
                );


            console.log(
                "Accesorios cargados:",
                accesorios
            );


            renderizarAccesorios(
                accesorios
            );


        } catch (error) {

            console.error(
                "Error cargando accesorios:",
                error
            );


            productosAccesorios.innerHTML = `
                <div class="sin-productos">

                    <i class="fa-solid fa-triangle-exclamation"></i>

                    <h3>
                        Error al cargar los accesorios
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
       RENDERIZAR ACCESORIOS
       DISEÑO ORIGINAL CONSERVADO
    ====================================================== */

    function renderizarAccesorios(productos) {

        if (!productos.length) {

            productosAccesorios.innerHTML = `
                <div class="sin-productos">

                    <i class="fa-solid fa-gem"></i>

                    <h3>
                        No hay accesorios
                    </h3>

                    <p>
                        Agrega tu primer accesorio.
                    </p>

                </div>
            `;

            return;
        }


        productosAccesorios.innerHTML =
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
                        ).toFixed(2);


                    const stock =
                        Number(
                            producto.stock || 0
                        );


                    return `
                        <article class="producto-card">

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
                                            <i class="fa-solid fa-gem"></i>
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
                                    Q${precio}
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
                                        onclick="editarAccesorio(${producto.id})"
                                    >

                                        <i class="fa-solid fa-pen"></i>

                                        Editar

                                    </button>


                                    <button
                                        type="button"
                                        class="btn-eliminar"
                                        onclick="eliminarAccesorio(${producto.id})"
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
       REINICIAR DESCUENTO
    ====================================================== */

    function reiniciarDescuento() {

        if (activarDescuento) {
            activarDescuento.checked = false;
        }

        if (campoDescuento) {
            campoDescuento.hidden = true;
        }

        if (inputDescuento) {
            inputDescuento.value = "";
        }

        if (precioConDescuento) {

            precioConDescuento.textContent =
                "El precio descontado se calculará automáticamente.";
        }
    }


    /* =====================================================
       ABRIR MODAL
    ====================================================== */

    window.abrirModal = function () {

        editandoId = null;

        imagenActual = null;


        if (tituloModal) {

            tituloModal.textContent =
                "Agregar Accesorio";
        }


        if (formulario) {
            formulario.reset();
        }


        if (inputGenero) {

            inputGenero.value =
                "unisex";
        }


        reiniciarDescuento();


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

    window.cerrarModal = function () {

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


        reiniciarDescuento();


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
                    !archivo.type.startsWith(
                        "image/"
                    )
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
       GUARDAR ACCESORIO
    ====================================================== */

    async function guardarProducto() {

        const nombre =
            inputNombre?.value.trim() || "";


        const descripcion =
            inputDescripcion?.value.trim() || "";


        let genero =
            inputGenero?.value || "unisex";


        const precio =
            parseFloat(
                inputPrecio?.value || ""
            );


        const stock =
            parseInt(
                inputStock?.value || "",
                10
            );


        genero =
            normalizarGenero(genero);


        /* =================================================
           VALIDACIONES
        ================================================== */

        if (!nombre) {

            alert(
                "Ingresa el nombre del accesorio."
            );

            inputNombre?.focus();

            return;
        }


        if (
            Number.isNaN(precio) ||
            precio < 0 ||
            inputPrecio?.value.trim() === ""
        ) {

            alert(
                "Ingresa un precio válido."
            );

            inputPrecio?.focus();

            return;
        }


        if (
            Number.isNaN(stock) ||
            stock < 0 ||
            inputStock?.value.trim() === ""
        ) {

            alert(
                "Ingresa una cantidad de stock válida."
            );

            inputStock?.focus();

            return;
        }


        /* =================================================
           VALIDAR DESCUENTO
        ================================================== */

        let descuento = 0;

        let precioFinal = precio;


        if (activarDescuento?.checked) {

            descuento =
                Number(inputDescuento?.value);


            if (
                !Number.isFinite(descuento) ||
                descuento < 1 ||
                descuento > 99 ||
                inputDescuento?.value.trim() === ""
            ) {

                alert(
                    "Ingresa un porcentaje de descuento válido entre 1 y 99."
                );

                inputDescuento?.focus();

                return;
            }


            precioFinal =
                Number(
                    (
                        precio -
                        (precio * descuento / 100)
                    ).toFixed(2)
                );
        }


        /* =================================================
           BOTÓN
        ================================================== */

        const botonGuardar =
            document.getElementById(
                "btnGuardarAccesorio"
            ) ||
            formulario?.querySelector(
                "button[type='submit']"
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


        let rutaImagen =
            imagenActual;

        let nuevaImagenSubida = null;


        try {

            /* ============================================
               SUBIR IMAGEN
            ============================================ */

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
                    `accesorio_${Date.now()}_${Math.random()
                        .toString(36)
                        .substring(2, 8)
                    }.${extension}`;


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
               EDITAR
            ============================================ */

            if (editandoId) {

                const datosActualizar = {

                    nombre:
                        nombre,

                    descripcion:
                        descripcion,

                    genero:
                        genero,

                    precio:
                        precio,

                    descuento:
                        descuento,

                    precio_final:
                        precioFinal,

                    stock:
                        stock,

                    categoria_id:
                        CATEGORIA_ACCESORIOS
                };


                if (
                    inputImagen?.files?.length &&
                    rutaImagen
                ) {

                    datosActualizar.imagen =
                        rutaImagen;
                }


                const {
                    error
                } =
                    await supabaseClient

                        .from(TABLA)

                        .update(
                            datosActualizar
                        )

                        .eq(
                            "id",
                            editandoId
                        )

                        .eq(
                            "categoria_id",
                            CATEGORIA_ACCESORIOS
                        );


                if (error) {
                    throw error;
                }


                /* ========================================
                   ELIMINAR IMAGEN ANTERIOR
                   SOLO SI LA ACTUALIZACIÓN FUNCIONÓ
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
                    "Accesorio actualizado correctamente."
                );
            }


            /* ============================================
               AGREGAR
            ============================================ */

            else {

                const datosNuevoProducto = {

                    nombre:
                        nombre,

                    descripcion:
                        descripcion,

                    genero:
                        genero,

                    precio:
                        precio,

                    descuento:
                        descuento,

                    precio_final:
                        precioFinal,

                    stock:
                        stock,

                    imagen:
                        rutaImagen || null,

                    activo:
                        true,

                    categoria_id:
                        CATEGORIA_ACCESORIOS
                };


                const {
                    error
                } =
                    await supabaseClient

                        .from(TABLA)

                        .insert(
                            datosNuevoProducto
                        );


                if (error) {
                    throw error;
                }


                alert(
                    "Accesorio agregado correctamente."
                );
            }


            /* ============================================
               CERRAR Y RECARGAR
            ============================================ */

            cerrarModal();

            await cargarAccesorios();


        } catch (error) {

            console.error(
                "Error guardando accesorio:",
                error
            );


            /* ============================================
               LIMPIAR IMAGEN NUEVA SI FALLÓ EL GUARDADO
            ============================================ */

            if (nuevaImagenSubida) {

                await eliminarImagenStorage(
                    nuevaImagenSubida
                );
            }


            alert(
                "No se pudo guardar el accesorio.\n\n" +
                (
                    error.message ||
                    "Error desconocido."
                )
            );


        } finally {

            if (botonGuardar) {

                botonGuardar.disabled =
                    false;

                botonGuardar.innerHTML =
                    textoOriginal;
            }
        }
    }


    /* =====================================================
       COMPATIBILIDAD CON HTML
    ====================================================== */

    window.guardarAccesorio =
        function () {

            guardarProducto();
        };


    /* =====================================================
       EDITAR ACCESORIO
    ====================================================== */

    window.editarAccesorio =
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
                            CATEGORIA_ACCESORIOS
                        )

                        .single();


                if (error) {
                    throw error;
                }


                if (!data) {

                    alert(
                        "No se encontró el accesorio."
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
                        "Editar Accesorio";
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
                    Number(data.descuento || 0);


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
                            data.nombre || "Accesorio"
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
                    "Error obteniendo accesorio:",
                    error
                );


                alert(
                    "No se pudo cargar el accesorio.\n\n" +
                    (
                        error.message ||
                        "Error desconocido."
                    )
                );
            }
        };


    /* =====================================================
       ELIMINAR ACCESORIO
    ====================================================== */

    window.eliminarAccesorio =
        async function (id) {

            const confirmar =
                confirm(
                    "¿Seguro que deseas eliminar este accesorio?\n\n" +
                    "Esta acción no se puede deshacer."
                );


            if (!confirmar) {
                return;
            }


            try {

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
                            CATEGORIA_ACCESORIOS
                        )

                        .single();


                if (errorBusqueda) {
                    throw errorBusqueda;
                }


                if (!producto) {

                    alert(
                        "El accesorio no existe."
                    );

                    return;
                }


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
                            CATEGORIA_ACCESORIOS
                        );


                if (errorEliminar) {
                    throw errorEliminar;
                }


                if (producto.imagen) {

                    await eliminarImagenStorage(
                        producto.imagen
                    );
                }


                alert(
                    "Accesorio eliminado correctamente."
                );


                await cargarAccesorios();


            } catch (error) {

                console.error(
                    "Error eliminando accesorio:",
                    error
                );


                alert(
                    "No se pudo eliminar el accesorio.\n\n" +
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
            ruta.startsWith("http://") ||
            ruta.startsWith("https://")
        ) {

            const marcador =
                `/storage/v1/object/public/${BUCKET}/`;


            const posicion =
                ruta.indexOf(
                    marcador
                );


            if (posicion !== -1) {

                ruta =
                    ruta.substring(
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


        if (
            !ruta.startsWith(
                CARPETA + "/"
            )
        ) {

            console.warn(
                "Imagen fuera de la carpeta accesorios:",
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
       INICIALIZACIÓN DE DESCUENTOS
    ====================================================== */

    configurarDescuento();


    /* =====================================================
       CARGA INICIAL
    ====================================================== */

    await cargarAccesorios();

});

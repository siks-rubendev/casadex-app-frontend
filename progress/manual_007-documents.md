# Manual Test Plan: 007-documents

## Prerrequisitos
- Backend levantado con `uv run uvicorn app.main:app --reload`
- Frontend levantado con `ng serve`
- MinIO corriendo (`docker-compose up minio`)
- Alembic migrado a head (`alembic upgrade head`)
- Usuario registrado y hogar creado

## Casos de prueba

### CA-1: Upload home document (PDF valido)
1. Navegar a Documentos -> fab "Anadir documento"
2. Seleccionar un PDF real
3. Rellenar nombre "Escritura 2020", tipo "Escritura"
4. Confirmar -> documento aparece en lista

### CA-2: Upload con MIME invalido
1. Intentar subir un .exe renombrado como .pdf
2. El modal debe mostrar error "Tipo de archivo no permitido"

### CA-3: Upload sin ser miembro del hogar
(Probar via API con curl/Bruno - no accesible en UI sin hogar activo)

### CA-4: Upload sin autenticacion
(Probar via API - la UI requiere login)

### CA-5: Nombre vacio o muy largo
1. Intentar subir con nombre vacio -> validacion de formulario impide submit
2. Intentar con nombre de 151 caracteres -> validacion impide submit

### CA-8: Upload con warranty_expires
1. Seleccionar tipo "Garantia"
2. Rellenar fecha de caducidad
3. Verificar que aparece badge de expiracion si procede

### CA-11: Lista incluye docs de items
1. Crear un item en una estancia del hogar activo
2. Subir un documento al item via API (POST /items/{id}/documents)
3. Verificar que aparece en la lista de documentos del hogar

### CA-13: Filtro por tipo
1. Con varios documentos de distintos tipos, usar los botones de filtro
2. Verificar que solo aparecen documentos del tipo seleccionado
3. Verificar que cambiar el filtro no genera peticion HTTP adicional

### CA-16: Detalle del documento
1. Tocar un documento -> navega a la pantalla de detalle
2. Verificar que muestra nombre, tipo y fecha de subida
3. Verificar que file_url no es una URL publica (no debe verse en UI)

### CA-18: Descarga
1. En el detalle, pulsar "Descargar"
2. Verificar que el navegador descarga el fichero con el nombre correcto
3. Verificar que el Content-Disposition es "attachment"

### CA-21: Editar documento
1. En el detalle, pulsar el icono de edicion
2. Modificar el nombre
3. Verificar que el detalle se actualiza

### CA-25: Eliminar documento
1. En el detalle, pulsar "Eliminar documento"
2. Confirmar en el alert
3. Verificar que navega a la lista y el documento ya no aparece

### CA-30: Aislamiento entre hogares
(Probar via API - cambiar al hogar B y verificar que no se ven docs del hogar A)

## Verificación de accesibilidad

### Teclado (Tab / Enter / Escape)
1. Navegar con Tab hasta el FAB "Añadir documento"
2. Pulsar Enter — el modal de subida debe abrirse y el foco debe moverse al primer campo (nombre)
3. Navegar con Tab por todos los campos del formulario (nombre, tipo, fecha, archivo)
4. Pulsar Escape — el modal debe cerrarse y el foco debe volver al FAB
5. Navegar con Tab por los botones de filtro de la lista y verificar que son activables con Enter/Espacio
6. En la lista de documentos, navegar con Tab a un ítem y pulsar Enter para ir al detalle
7. En el detalle, verificar que los botones "Descargar" y "Eliminar documento" son alcanzables con Tab y activables con Enter

### Lector de pantalla (VoiceOver iOS / TalkBack Android)
1. Abrir la lista de documentos — VoiceOver debe leer "Documentos" como título de la página
2. Para un documento con garantía próxima a vencer, verificar que VoiceOver anuncia el badge "Vence pronto" con `role="status"`
3. Abrir el modal de subida, dejar el nombre vacío y pulsar Guardar — VoiceOver debe anunciar el error inline inmediatamente (`role="alert"`)
4. Durante la descarga de un documento, verificar que VoiceOver anuncia "Descargando..." cuando el spinner aparece
5. Filtrar por tipo "Garantías" — VoiceOver debe anunciar el segmento seleccionado

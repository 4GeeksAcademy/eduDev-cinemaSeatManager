# Cinema Seat Manager UI

Interfaz para gestionar asientos de una sala de cine con búsqueda de pares de asientos contiguos y escenarios predefinidos.

## ¿Qué hace este proyecto?

- Renderiza una grilla de sala con 8 filas x 10 asientos en el navegador.
- Carga escenarios predefinidos (`empty`, `partial`, `nearly-full`, `full`) desde los controles.
- Permite seleccionar varios asientos disponibles, reservar todos los seleccionados y encontrar pares contiguos con contexto.
- Mantiene un panel de feedback y un contador de estado en vivo.
- Incluye un modo de consola para ejecutar la lógica con salida determinística.

## Inicio rápido

```bash
npm install
npm run start
```

Abrí la URL local mostrada en consola (normalmente `http://localhost:5173`).

## Scripts

```bash
npm run start      # levantar servidor de desarrollo con Vite
npm run test       # ejecutar tests con Vitest
npm run typecheck  # validar tipos de TypeScript
npm run build      # build de producción
npm run console    # correr consola con escenarios
```

## Estructura

- `index.html`: plantilla principal con `#app`, controles y panel de feedback.
- `src/main.ts`: inicializa la app y muestra fallback seguro si falta el shell.
- `src/ui/*`: módulos de UI (`app`, `events`, `state`, `render`, `reporting`).
- `src/cinema/*`: lógica de dominio y runner de escenarios para consola.

## Detalles

- El reto principal de 4Geeks se cumple íntegramente con el runner de consola (`npm run console`), que ejecuta la lógica en modo determinístico.
- La interfaz web es una extensión adicional del proyecto para visualizar y practicar la misma lógica.

- Los errores de inicio de la app se reportan por una ruta de diagnóstico estable.
- Los botones de escenario validan `data-scenario` para evitar errores ante valores obsoletos.
- Los tests cubren comportamiento DOM, carga de escenarios, fallback y transiciones de estado.

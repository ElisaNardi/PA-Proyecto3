# EVOBOX 🥊

**Sistema de gestión y seguimiento de entrenamientos de boxeo**
**Materia:** Programación Avanzada — UTN FRVM · **Año:** 2026

EVOBOX es un MVP que conecta a un **entrenador** con sus **boxeadores**: el entrenador planifica y asigna entrenamientos, y el boxeador registra su cumplimiento, sus lesiones, sus mediciones físicas y su alimentación. Con esos datos el sistema muestra cómo evoluciona cada boxeador respecto de las metas que le fijó su entrenador.

Este documento reúne todo lo necesario para **entender, levantar, probar y continuar** el proyecto: el análisis del negocio y el diseño basado en **Domain-Driven Design (DDD)**, la arquitectura del backend y del frontend, la API, las reglas de negocio, la estrategia de testing y las instrucciones operativas. Las decisiones de diseño están justificadas en la sección [16](#16-decisiones-de-diseño-y-sus-justificaciones).

## Índice

1. [Descripción y alcance](#1-descripción-y-alcance)
2. [Tecnologías](#2-tecnologías)
3. [Estructura del repositorio](#3-estructura-del-repositorio)
4. [DDD estratégico](#4-ddd-estratégico)
5. [DDD táctico: el modelo de dominio](#5-ddd-táctico-el-modelo-de-dominio)
6. [Arquitectura por capas](#6-arquitectura-por-capas)
7. [Módulos del backend en detalle](#7-módulos-del-backend-en-detalle)
8. [Casos de uso](#8-casos-de-uso)
9. [API REST](#9-api-rest)
10. [Frontend](#10-frontend)
11. [Seguridad](#11-seguridad)
12. [Requisitos e instalación](#12-requisitos-e-instalación)
13. [Base de datos y despliegue](#13-base-de-datos-y-despliegue)
14. [Testing](#14-testing)
15. [Trabajo con Git](#15-trabajo-con-git)
16. [Decisiones de diseño y sus justificaciones](#16-decisiones-de-diseño-y-sus-justificaciones)
17. [Estado actual y mejoras posibles](#17-estado-actual-y-mejoras-posibles)
18. [Épicas, historias de usuario y equipo](#18-épicas-historias-de-usuario-y-equipo)

---

## 1. Descripción y alcance

**Propósito del negocio:** organizar y hacer seguimiento de la actividad física y el entrenamiento de boxeo, fortaleciendo la relación entre entrenador y boxeador a través de una planificación guiada y medible.

El ciclo de negocio que el sistema sostiene es:

```text
entrenador asigna objetivo  →  boxeador entrena  →  el sistema muestra la evolución  →  el entrenador ajusta
```

### Qué resuelve

- **Entrenamientos.** El eje del negocio. Hay tres tipos según el momento del boxeador: *rutinario* (trabajo de base), *pre-pelea* (orientado a una pelea con fecha concreta) y *post-pelea* (recuperación). Un entrenamiento agrupa rutinas, y cada rutina agrupa ejercicios. El entrenador es quien decide; el boxeador puede sugerir.
- **Lesiones.** El boxeador registra sus lesiones y el entrenador las consulta antes de asignar o ajustar una rutina. Cada cambio de estado queda fechado en un historial.
- **Mediciones físicas.** Historial de peso, altura y otras medidas del boxeador. La **categoría de peso** de competición se calcula automáticamente a partir del último peso.
- **Nutrición.** El sistema calcula una **referencia nutricional** (calorías y macronutrientes) a partir del objetivo del entrenamiento y la última medición; el entrenador la aprueba o ajusta. El boxeador registra lo que consume cada día.
- **Evolución.** Cumplimiento de rutinas, progreso de peso hacia el peso objetivo y calorías consumidas frente a la meta, para un período elegido.
- **Usuarios.** Registro, inicio de sesión, perfil y vínculo entre un entrenador y sus boxeadores.

### Actores

| Actor | Qué hace |
|---|---|
| **Entrenador** | Asigna entrenamientos, define objetivos, considera sugerencias y lesiones, aprueba referencias nutricionales y supervisa la evolución física y nutricional de sus boxeadores vinculados. |
| **Boxeador** | Consulta sus entrenamientos y registra su cumplimiento; envía sugerencias; registra lesiones, mediciones físicas y consumos; ve su propia evolución. |

Cada boxeador tiene **un único entrenador** a la vez, y un boxeador recién registrado queda sin entrenador hasta que alguno lo vincula.

### Fuera de alcance

Por definición del enunciado del trabajo, el MVP **no** incluye gestión de cuotas o pagos, turnos o reservas, facturación ni administración comercial de un gimnasio.

---

## 2. Tecnologías

| Componente | Tecnología |
|---|---|
| Backend | NestJS 12 + TypeScript |
| Frontend | React 19 + TypeScript + Vite (react-router, TanStack Query, axios) |
| Base de datos | PostgreSQL 18 (vía Docker Compose) |
| ORM | TypeORM |
| Autenticación | JWT (`@nestjs/jwt`) + bcrypt |
| Validación | class-validator / class-transformer |
| Seguridad HTTP | helmet, CORS acotado, rate limiting en `/auth` (`@nestjs/throttler`) |
| API | REST / JSON, prefijo `/api` |
| Testing | Jest (unitarios), supertest + Testcontainers (integración) |

---

## 3. Estructura del repositorio

```text
PA-Proyecto3/
├── backend/
│   ├── src/
│   │   ├── modules/{auth,usuarios,entrenamientos,lesiones,monitoreo,evolucion}/
│   │   │   └── <módulo>/{domain,application,infrastructure}/
│   │   ├── shared/              kernel compartido: Medida, CategoriaPeso, excepciones, Unit of Work
│   │   ├── config/              variables de entorno, base de datos, JWT
│   │   ├── database/            setup, init-schema y seeds
│   │   ├── app.config.ts        configuración HTTP común (helmet, CORS, pipes, filtro)
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── test/                    pruebas de integración (e2e)
│   ├── compose.yaml
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/                     app, core, features (una por épica), shared, styles
│   ├── .env.example
│   └── package.json
└── README.md
```

Cada módulo del backend sigue **la misma estructura de tres capas** (`domain`, `application`, `infrastructure`). Ver [sección 6](#6-arquitectura-por-capas).

---

## 4. DDD estratégico

El diseño estratégico responde a la pregunta: *¿qué problema resolvemos, cómo lo partimos y cómo se hablan las partes?*

### 4.1 Dominio y subdominios

El **dominio** es el seguimiento del entrenamiento de un boxeador. Se divide en subdominios de distinto valor para el negocio:

| Subdominio | Tipo | Por qué |
|---|---|---|
| **Entrenamiento** | **Core** | Es el eje del negocio: planificación guiada entre entrenador y boxeador. Es lo que diferencia a EVOBOX. |
| **Evolución** | **Core** | Cierra el ciclo de negocio: convierte los datos en seguimiento de objetivos. |
| **Usuarios** | Soporte | Necesario, pero no es diferenciador: identidad, roles y vínculo. |
| **Monitoreo** (mediciones y nutrición) | Soporte | Alimenta la evolución y el cálculo nutricional. |
| **Lesiones** | Soporte | Condiciona las decisiones del entrenador, pero tiene reglas simples. |

### 4.2 Contextos delimitados (Bounded Contexts)

Un *bounded context* es un límite dentro del cual los términos tienen un significado único y reglas bien definidas. En EVOBOX **cada contexto es un módulo del backend** (`backend/src/modules/<contexto>/`), y es dueño de sus datos:

| Contexto | Tipo | Dueño de | Agregados / raíces |
|---|---|---|---|
| `entrenamientos` | Core | Entrenamientos, rutinas, ejercicios, objetivos y sugerencias | `Entrenamiento`, `Sugerencia` |
| `evolucion` | Core | Estadísticas, comparaciones y seguimiento de objetivos | *ninguno* (solo lee de otros contextos) |
| `usuarios` | Soporte | Entrenador, boxeador y vinculación | `Usuario` (con `Entrenador` y `Boxeador`) |
| `monitoreo` | Soporte | Mediciones físicas, categoría de peso, referencias nutricionales y registros de consumo | `MedicionFisica`, `ReferenciaNutricional`, `RegistroConsumo` |
| `lesiones` | Soporte | Lesiones y su historial de cambios de estado | `Lesion` |
| `auth` | Transversal | Registro y login. *No es un contexto de negocio propio:* es una responsabilidad técnica que usa el repositorio de usuarios. | *ninguno* |

Una misma palabra puede significar cosas distintas según el contexto. Por ejemplo, el **peso** es, en `monitoreo`, un dato histórico de una medición; en `entrenamientos`, el **peso objetivo** de una meta; y en un `Ejercicio`, la **carga** que se levanta. Que cada contexto tenga su propio modelo evita mezclar esos significados.

### 4.3 Mapa de contexto (Context Map)

Muestra cómo se relacionan los contextos. La flecha apunta hacia el contexto **del que se depende** (el proveedor de datos):

```mermaid
flowchart LR
    AUTH[auth]
    USU[usuarios<br/>soporte]
    ENT[entrenamientos<br/>CORE]
    LES[lesiones<br/>soporte]
    MON[monitoreo<br/>soporte]
    EVO[evolucion<br/>CORE]
    SH[(shared<br/>kernel compartido)]

    AUTH --> USU
    ENT --> LES
    ENT --> USU
    LES --> USU
    MON --> ENT
    MON --> USU
    USU --> MON
    EVO --> MON
    EVO --> ENT
    EVO --> USU

    ENT -.-> SH
    USU -.-> SH
    MON -.-> SH
    LES -.-> SH
```

| Relación | Cómo se integra | Patrón DDD |
|---|---|---|
| Todos → `shared` | Comparten `Medida`, `CategoriaPeso`, `Rol`, las excepciones base y el Unit of Work. | **Shared Kernel** (acotado a lo que usan varios módulos) |
| `entrenamientos` → `lesiones` | Al asignar o ajustar un entrenamiento se consultan las lesiones activas del boxeador y se muestran como **advertencia no bloqueante** (`AdvertenciasLesionesService`). | **Customer / Supplier** |
| `monitoreo` → `entrenamientos` | Para calcular una referencia nutricional se necesita el objetivo (peso objetivo) del entrenamiento, que se lee por un **puerto** (`IObjetivosQuery`). | **Customer / Supplier**, con puerto |
| `monitoreo` → `usuarios` | Para validar que un entrenador puede ver a un boxeador, y para listar las últimas mediciones de sus boxeadores. | Customer / Supplier |
| `usuarios` → `monitoreo` | El perfil del boxeador deriva su peso inicial, peso actual, altura y **categoría** de su historial de mediciones. | Customer / Supplier |
| `evolucion` → `monitoreo`, `entrenamientos`, `usuarios` | No tiene datos propios: define **puertos de lectura** (`IMedicionesLector`, `IConsumosLector`, `IEntrenamientosLector`) y un adaptador que consulta lo que necesita. | **Anticorruption Layer** (los puertos traducen los datos de otros contextos al lenguaje de Evolución) |
| `lesiones` → `usuarios` | Para validar que quien consulta una lesión es el propio boxeador o su entrenador vinculado (`AccesoLesionesValidator`). | Customer / Supplier |
| `auth` → `usuarios` | Registra y autentica usando el repositorio de usuarios. | Conformista |

> **Regla de integración:** un contexto **no** referencia los objetos de otro. Se vincula a otros agregados **por id** (`boxeadorId`), nunca por objeto o lista.

### 4.4 Lenguaje ubicuo

El **lenguaje ubicuo** es el vocabulario compartido entre negocio y código: cada término de esta tabla es el nombre real de una clase, un campo o una pantalla.

| Término | Definición |
|---|---|
| **Entrenador** | Persona responsable de planificar el trabajo de sus boxeadores vinculados. Decide el entrenamiento final, considerando sugerencias y lesiones. |
| **Boxeador** | Persona que ejecuta el entrenamiento asignado. Puede sugerir y registrar sus propias lesiones. Tiene un único entrenador a la vez. |
| **Tipo de entrenamiento** | `RUTINARIO`, `PRE_PELEA` o `POST_PELEA`. |
| **Entrenamiento** | Conjunto de rutinas con uno o más objetivos, para un ciclo de preparación completo. |
| **Rutina** | Conjunto de ejercicios asignados por el entrenador. |
| **Ejercicio** | Trabajo concreto de una rutina: se mide **por repeticiones o por duración** (exactamente una de las dos), con series y, opcionalmente, un peso de carga. |
| **Cumplimiento** | Lo que el boxeador efectivamente hizo en un ejercicio (completado, peso realizado, repeticiones o segundos realizados). |
| **Objetivo** | Meta que define el entrenador para un **entrenamiento** (no para una rutina ni para el boxeador en general), con un peso objetivo opcional. |
| **Peso objetivo** | Peso **corporal** que el entrenador fija como meta. No confundir con el peso de carga de un ejercicio. |
| **Sugerencia** | Pedido o preferencia del boxeador al entrenador, sin carácter decisorio. Queda `PENDIENTE` hasta que el entrenador la marca como tomada o no tomada en cuenta. |
| **Lesión** | Limitación física registrada por el boxeador, que el entrenador debe tener en cuenta. |
| **Cambio de estado de lesión** | Registro fechado de una transición entre `ACTIVA` y `RECUPERADA`. El historial se conserva siempre. |
| **Medición física** | Registro fechado de peso y altura (obligatorios) y, opcionalmente, porcentaje de grasa, envergadura y perímetros. |
| **Peso inicial / altura inicial** | Referencias fijas del boxeador: no cambian con mediciones posteriores. |
| **Peso actual** | Peso de la última medición registrada. |
| **Categoría de peso** | División de competición del boxeador, calculada a partir de su último peso. |
| **Medida** | Valor físico validado (mayor que cero). |
| **Referencia nutricional** | Calorías y macronutrientes recomendados, asociados a un objetivo, con un período de vigencia. Se calcula automáticamente y la aprueba o ajusta el entrenador. |
| **Registro de consumo** | Calorías y macronutrientes que el boxeador efectivamente consumió en un día. |
| **Evolución** | Comparación del peso, el consumo y el cumplimiento de rutinas a lo largo de un período. |

### 4.5 Comandos, eventos y políticas

| Comando | Actor | Resultado | Política o regla que dispara |
|---|---|---|---|
| Asignar entrenamiento | Entrenador | Entrenamiento asignado | Valida rutinas, tipo y vínculo entrenador-boxeador |
| Definir objetivo | Entrenador | Objetivo asociado al entrenamiento | El entrenamiento debe existir y ser del entrenador |
| Ajustar entrenamiento | Entrenador | Entrenamiento modificado | Muestra las lesiones activas como advertencia no bloqueante |
| Enviar sugerencia | Boxeador | Sugerencia registrada | Nace en estado `PENDIENTE` |
| Resolver sugerencia | Entrenador | Sugerencia resuelta | Registra la decisión; no se puede resolver dos veces |
| Registrar lesión | Boxeador | Lesión registrada | Estado inicial `ACTIVA` con su primer cambio de estado |
| Cambiar estado de lesión | Boxeador | Estado actualizado | Agrega un cambio fechado, sin sobrescribir el anterior |
| Registrar medición | Boxeador | Medición registrada | Calcula la categoría de peso automáticamente |
| Calcular referencia nutricional | Boxeador | Referencia pendiente de aprobación | Parte del objetivo y de la última medición |
| Resolver referencia nutricional | Entrenador | Referencia aprobada o ajustada | Cierra la vigencia de las anteriores |
| Registrar consumo | Boxeador | Consumo registrado | No admite fechas futuras ni valores negativos |

---
## 5. DDD táctico: el modelo de dominio

El diseño táctico traduce el análisis al código: **agregados, entidades, value objects, servicios de dominio, factories y repositorios**. Todo esto vive en la capa `domain/` de cada módulo y **no depende de NestJS ni de TypeORM** (ver [sección 6](#6-arquitectura-por-capas)).

### 5.1 Conceptos

| Concepto | Qué es | Ejemplo en EVOBOX |
|---|---|---|
| **Entidad** | Objeto con identidad propia que cambia en el tiempo sin dejar de ser el mismo. | `Entrenamiento`, `Lesion`, `Boxeador` |
| **Value Object** | Objeto definido por sus valores, inmutable y sin identidad. Valida su propio dato. | `Email`, `Medida`, `CantidadNutricional`, `Perimetros` |
| **Agregado** | Grupo de objetos que deben mantenerse consistentes en una misma operación, con una **raíz** que controla todos los cambios. | `Entrenamiento` (raíz) con `Rutina`, `Ejercicio` y `Objetivo` |
| **Servicio de dominio** | Lógica del dominio que no pertenece a una sola entidad. | `categoriaPesoPara()`, las funciones de `dia-calendario` |
| **Factory** | Crea objetos válidos y aplica las reglas de "nacimiento". | `LesionesFactory`, `EntrenamientosFactory` |
| **Repositorio** | Interfaz (puerto) que el dominio define para guardar y recuperar agregados. | `ILesionesRepository` |
| **Excepción de dominio** | Una regla del objeto fue violada. | `EmailInvalidoException`, `FechaPeleaRequeridaException` |

### 5.2 Mapa de agregados

```mermaid
classDiagram
    class Usuario {
        id
        nombre
        email : Email
        passwordHash
        rol : Rol
    }
    class Boxeador {
        entrenadorId
        pesoInicial : Medida
        alturaInicial : Medida
        sexo
        categoria
    }
    class Entrenador
    Usuario <|-- Boxeador
    Usuario <|-- Entrenador

    class Entrenamiento {
        <<raíz>>
        boxeadorId
        tipo
        fechaInicio
        fechaFin
        fechaPelea
        estaRealizado()
    }
    class Rutina {
        estaCompletada()
    }
    class Ejercicio {
        series
        repeticiones
        duracionSegundos
        completar()
    }
    class Objetivo {
        descripcion
        pesoObjetivo : Medida
    }
    Entrenamiento "1" *-- "1..*" Rutina
    Rutina "1" *-- "1..*" Ejercicio
    Entrenamiento "1" *-- "0..*" Objetivo

    class Sugerencia {
        <<raíz>>
        boxeadorId
        entrenadorId
        estado
    }

    class Lesion {
        <<raíz>>
        boxeadorId
        zona
        gravedad
        getEstadoActual()
    }
    class CambioEstadoLesion {
        estadoAnterior
        estadoNuevo
        fecha
    }
    Lesion "1" *-- "1..*" CambioEstadoLesion

    class MedicionFisica {
        <<raíz>>
        boxeadorId
        fecha
        peso : Medida
        altura : Medida
        categoriaPeso
    }
    class ReferenciaNutricional {
        <<raíz>>
        objetivoId
        caloriasDiarias
        fechaInicio
        fechaFin
        aprobada
    }
    class RegistroConsumo {
        <<raíz>>
        boxeadorId
        fecha
        caloriasConsumidas
    }
```

**Raíces con repositorio propio:** `Usuario`, `Entrenamiento`, `Sugerencia`, `Lesion`, `MedicionFisica`, `ReferenciaNutricional`, `RegistroConsumo`.
**Entidades hijas sin repositorio** (se guardan y leen con su raíz): `Rutina`, `Ejercicio`, `Objetivo`, `CambioEstadoLesion`.
**Agregados que se referencian por id, nunca por objeto:** `Entrenamiento.boxeadorId`, `Lesion.boxeadorId`, `MedicionFisica.boxeadorId`, `ReferenciaNutricional.objetivoId`, etc.

### 5.3 Agregados, uno por uno

#### Usuario (módulo `usuarios`)
- **`Usuario`** (entidad): `id`, `nombre`, `email` (VO `Email`), `passwordHash`, `rol` (inmutable).
- **`Boxeador`** y **`Entrenador`** especializan a `Usuario` y **comparten la clave primaria**. El boxeador agrega `entrenadorId` (vacío hasta que lo vincula un entrenador), `pesoInicial`, `alturaInicial` (ambos `Medida`), `sexo` y `categoria`.
- **VO `Email`**: se normaliza (sin espacios, en minúsculas) y se valida su formato al crearlo. Constructor privado + `Email.crear()`.
- **Enums:** `Rol` (`ENTRENADOR`, `BOXEADOR`, en `shared`) y `Sexo`.
- El **rol se fija al crear** el usuario y no cambia. El **peso inicial y la altura inicial no se modifican** con mediciones posteriores: el perfil los toma de la primera medición cuando el boxeador todavía no los tiene.

#### Entrenamiento (módulo `entrenamientos`)
- **`Entrenamiento`** (raíz): `tipo`, `fechaInicio`, `fechaFin`, `fechaPelea`, `boxeadorId`, `entrenadorId`, sus `rutinas` y sus `objetivos`.
- **`Rutina`**: un conjunto de ejercicios. Sabe si está completada (`estaCompletada()`) y si tiene cumplimiento registrado.
- **`Ejercicio`**: `nombre`, `descripcion`, `series`, **`repeticiones` o `duracionSegundos`** (exactamente uno), `peso` opcional (`Medida`) y los datos de cumplimiento (`completado`, `pesoRealizado`, `repeticionesRealizadas`, `segundosRealizados`).
- **`Objetivo`**: `descripcion` obligatoria y `pesoObjetivo` opcional (`Medida`).
- **Estados derivados, no guardados:** `Entrenamiento.getEstado()` devuelve `REALIZADO` solo si todas las rutinas están completadas, y una rutina está completada si todos sus ejercicios lo están. Un estado que se puede deducir se **calcula**; así nunca queda desincronizado.
- **Enums:** `TipoEntrenamiento` (`RUTINARIO`, `PRE_PELEA`, `POST_PELEA`) y `EstadoEntrenamiento` (`PENDIENTE`, `REALIZADO`).
- **Métodos de negocio de la raíz:** `ajustar()`, `agregarRutina()`, `quitarRutina()`, `agregarObjetivo()`, y el método estático `validarFechas()`.
- **Protecciones de coherencia:** no se puede quitar la última rutina de un entrenamiento; no se puede eliminar una rutina, ni editar o eliminar un ejercicio, que ya tengan cumplimiento registrado (`CONFLICT`).

#### Sugerencia (módulo `entrenamientos`)
- **`Sugerencia`** (raíz propia): `boxeadorId`, `entrenadorId`, `texto`, `estado`.
- **Enum `EstadoSugerencia`:** `PENDIENTE` → `TOMADA_EN_CUENTA` o `NO_TOMADA_EN_CUENTA`. Solo el entrenador resuelve, y una sugerencia resuelta no se vuelve a resolver.
- Es un agregado simple (sin value objects ni hijos). Su ciclo de vida lo gestionan `SugerenciasService` y `SugerenciasRepository`: el repositorio la crea en estado `PENDIENTE` y la resuelve con una **actualización condicional** (`... WHERE estado = 'PENDIENTE'`), de modo que dos resoluciones simultáneas no se pisan.

#### Lesión (módulo `lesiones`)
- **`Lesion`** (raíz): `boxeadorId`, `zona`, `descripcion`, `gravedad`, `fecha` y la lista de `cambiosEstado`.
- **`CambioEstadoLesion`**: `estadoAnterior`, `estadoNuevo`, `fecha`.
- **Enums:** `EstadoLesion` (`ACTIVA`, `RECUPERADA`) y `Gravedad`.
- **El estado actual se deriva del historial** (`getEstadoActual()` toma el cambio más reciente). Una lesión **nace `ACTIVA`** con su primer cambio ya registrado, y cada transición **agrega** un cambio fechado: el estado anterior jamás se sobrescribe. Pasar a un estado en el que ya está lanza `LesionYaEnEseEstadoException`.

#### Medición física (módulo `monitoreo`)
- **`MedicionFisica`** (raíz): `boxeadorId`, `fecha`, `peso` y `altura` (`Medida`, obligatorios), `porcentajeGrasa`, `envergadura` y `perimetros` (opcionales) y `categoriaPeso`.
- **VO `Perimetros`**: brazo, cintura, cadera, pecho, muslo y pantorrilla, validados juntos.
- **La categoría de peso nunca viene del cliente:** la calcula el dominio al crear la medición (`MedicionesFactory.create`) con el servicio `categoriaPesoPara(peso)`.
- **El historial es *append-only*:** una medición registrada no se edita ni se borra; un error se corrige con una medición nueva.

#### Referencia nutricional (módulo `monitoreo`)
- **`ReferenciaNutricional`** (raíz): `objetivoId`, `caloriasDiarias`, `proteinas`, `carbohidratos`, `grasas` (todos `CantidadNutricional`), `fechaInicio`, `fechaFin` (vacía mientras está vigente), `fechaPesaje` y `aprobada`.
- **VO `CantidadNutricional`**: no admite valores negativos ni no finitos.
- **Vigencia:** al resolver una referencia se **cierra** la anterior (`cerrarVigencia(fechaFin)`) y queda una nueva, de modo que el historial de consumos ya registrado **nunca se altera**.
- **Cálculo automático** (`ReferenciasNutricionalesFactory.calcular`): calorías base = peso actual × 31; si el peso objetivo es **menor** que el actual se restan 450 kcal, si es **mayor** se suman 350; proteínas = peso × 2 g; carbohidratos = 45 % de las calorías ÷ 4; grasas = 25 % de las calorías ÷ 9. La referencia nace **sin aprobar** y el entrenador la aprueba o la ajusta.

#### Registro de consumo (módulo `monitoreo`)
- **`RegistroConsumo`** (raíz): `boxeadorId`, `fecha`, calorías y macronutrientes consumidos. No admite fechas futuras ni valores negativos.

### 5.4 Value Objects

| Value Object | Módulo | Qué garantiza |
|---|---|---|
| `Email` | `usuarios` | Formato válido y normalizado (minúsculas, sin espacios). |
| `Medida` | `shared` | Número finito **mayor que cero**. Variantes: `crearNoNegativa()` (admite cero, para pesos realizados) y `reconstituir()` (sin validar, para lo ya guardado). |
| `Perimetros` | `monitoreo` | Perímetros corporales dentro de rango. |
| `CantidadNutricional` | `monitoreo` | Cantidad de calorías o macronutrientes no negativa. |
| `CumplimientoRutinas` | `evolucion` | Asignadas, completadas y porcentaje (0 si no hay rutinas). |
| `ProgresoPeso` | `evolucion` | Variación, faltante y porcentaje de avance hacia el peso objetivo. |
| `ConsumoCalorico` | `evolucion` | Promedio diario de calorías y su relación con la meta. |

**Convención:** se crea un value object **solo si el dato tiene una validación propia**. Si no, queda como un tipo primitivo. Todos tienen constructor privado y se crean con un método estático (`crear`, `create`), nunca con `new` desde afuera.

### 5.5 Servicios de dominio

| Servicio | Ubicación | Qué hace |
|---|---|---|
| `categoriaPesoPara(pesoKg)` | `shared/domain/services/categoria-peso.calculator.ts` | Devuelve la categoría de peso a partir de los kilos. |
| `hoyEnZona`, `inicioDeHoy`, `inicioDelDiaSiguiente` | `shared/domain/services/dia-calendario.ts` | Resuelven "hoy" según la zona horaria configurada (`APP_TIMEZONE`). Las fechas de calendario (`YYYY-MM-DD`) se guardan a las 00:00 UTC. |

**Categorías de peso** (peso en kg, el límite superior es inclusivo):

| Hasta | Categoría | Hasta | Categoría |
|---|---|---|---|
| 50,8 | `MOSCA` | 72,6 | `MEDIANO` |
| 53,5 | `GALLO` | 79,4 | `SEMIPESADO` |
| 57,2 | `PLUMA` | 90,7 | `CRUCERO` |
| 61,2 | `LIGERO` | más de 90,7 | `PESADO` |
| 66,7 | `WELTER` | | |

El enum `CategoriaPeso` define 17 categorías estándar del boxeo; el cálculo del MVP usa estas nueve y se aplica **por igual a ambos sexos** (el sexo es un dato informativo y no interviene).

### 5.6 Factories: `create` y `reconstitute`

Los objetos de dominio se construyen de dos maneras, con intenciones distintas:

- **Crear** (`crear`, `create`): arma un objeto **nuevo** y aplica las **reglas de nacimiento** (validaciones, estado inicial, cálculos).
- **Reconstruir** (`reconstruir`, `reconstitute`, `reconstituir`): rearma un objeto que **viene de la base de datos**. Confía en lo persistido y **no vuelve a validar**, por lo que una fila vieja nunca rompe la lectura de todo el historial. Solo lo usa el mapper ORM.

La creación va **en una factory** (`XxxFactory`, en `domain/factories/`) cuando el objeto arma value objects o tiene hijos: `UsuariosFactory`, `EntrenamientosFactory`, `LesionesFactory`, `MedicionesFactory`, `ReferenciasNutricionalesFactory` y `RegistrosConsumoFactory`.

```ts
// Una lesión nace ACTIVA, con su primer cambio de estado ya registrado.
static crear(input: CrearLesionInput, ahora: Date, zona: string): Lesion {
    if (input.fecha >= inicioDelDiaSiguiente(ahora, zona)) throw new FechaLesionFuturaException();
    const primerCambio = CambioEstadoLesion.crear({ estadoNuevo: EstadoLesion.ACTIVA, fecha: input.fecha });
    return new Lesion(null, input.boxeadorId, input.descripcion, input.zona, input.gravedad, input.fecha, [primerCambio]);
}
```

### 5.7 Repositorios (puertos del dominio)

Cada raíz define en `domain/ports/` una **interfaz** de repositorio y un **token de inyección** (`Symbol`). El dominio habla con la interfaz; la implementación con TypeORM vive en `infrastructure/`. Así el dominio no sabe que existe una base de datos.

| Puerto | Raíz | Operaciones destacadas |
|---|---|---|
| `IUsuariosRepository` | `Usuario` | `save`, `findByEmail`, `findById`, `findBoxeadoresByEntrenador`, `vincularEntrenadorSiNoTiene` |
| `IEntrenamientosRepository` | `Entrenamiento` | `save`, `findById`, `findByBoxeadorId` |
| `ILesionesRepository` | `Lesion` | `save`, `findById` (con bloqueo opcional), `findByBoxeadorId` |
| `IMedicionesRepository` | `MedicionFisica` | `save`, `findByBoxeador` (con rango de fechas), `findUltimaPorBoxeadores` |
| `IReferenciasNutricionalesRepository` | `ReferenciaNutricional` | `save`, `findVigentesByBoxeadorId`, `findPendientesByBoxeadorId`, `aprobarSiPendiente`, `cerrarSiPendiente` |
| `IRegistrosConsumoRepository` | `RegistroConsumo` | `save`, `findByBoxeadorIdAndFecha` |

Además hay **puertos de consulta** que permiten a un contexto leer de otro sin conocer su modelo: `IObjetivosQuery`, `IMedicionesFisicasQuery`, `IBoxeadorAccessQuery` y los tres lectores de Evolución.

### 5.8 Excepciones

Hay dos familias, con un código común (`AppErrorCode`) que el filtro global traduce a un estado HTTP:

| Tipo | Se lanza cuando… | Hereda de | Ejemplos |
|---|---|---|---|
| **Excepción de dominio** | Se viola una regla de un objeto | `DomainException` | `EmailInvalidoException`, `MedidaInvalidaException`, `EntrenamientoSinRutinasException`, `FechaPeleaRequeridaException`, `LesionYaEnEseEstadoException` |
| **Excepción de aplicación** | Algo no se puede hacer ahora (no existe, ya está resuelto, ya está vinculado) | `ApplicationException` | `LesionNoEncontradaException`, `BoxeadorYaVinculadoException`, `ReferenciaNutricionalYaResueltaException` |

| `AppErrorCode` | HTTP |
|---|---|
| `INVALID_INPUT` | 400 |
| `NOT_FOUND` | 404 |
| `CONFLICT` | 409 |

Los errores de autenticación y autorización usan las excepciones de Nest: **401** (sin sesión o token inválido), **403** (sin permiso) y **429** (demasiados intentos en `/auth`).

### 5.9 Reglas de negocio y dónde se aplican

Cada regla del análisis tiene un lugar concreto del código que la hace cumplir:

| N° | Regla | Dónde se aplica |
|---|---|---|
| 1 | Toda medición pertenece a un boxeador existente. | El `boxeadorId` sale del token JWT en `MedicionesController`. |
| 2 | Una medición registra fecha, peso y altura válidos, ambos mayores que cero. | `MedicionesFactory.create`, `Medida.create` y `CrearMedicionDto`. |
| 3, 12 | El historial se conserva y una medición no se edita: la corrección es una medición nueva. | No existe caso de uso de edición ni de baja; el repositorio solo ofrece `save` y consultas. |
| 4 | El peso actual es el de la última medición. | `ObtenerPerfilBoxeadorUseCase` toma la última del historial. |
| 5, 11 | Cuando no existen valores iniciales establecidos, el peso y la altura inicial se obtienen de la primera medición física del boxeador. | `ObtenerPerfilBoxeadorUseCase` y atributos `readonly` de `Boxeador`. |
| 6 | Toda referencia nutricional se vincula a un objetivo existente. | `CalcularReferenciaNutricionalUseCase` consulta `IObjetivosQuery` y lanza `ObjetivoNoEncontradoException`. |
| 7 | Calorías y macronutrientes no pueden ser negativos. | `CantidadNutricional.crear` (`ValoresNutricionalesNegativosException`). |
| 8 | Todo registro de consumo tiene boxeador y fecha. | `RegistrosConsumoFactory.crear`. |
| 9 | Modificar una referencia no altera los consumos históricos. | `ResolverReferenciaNutricionalUseCase` gestiona la vigencia de las referencias sin modificar los registros de consumo. |
| 10 | La altura es obligatoria; grasa, perímetros y envergadura son opcionales. | `CrearMedicionDto` y `MedicionesFactory.create`. |
| 13 | La referencia se calcula a partir del objetivo y la última medición; el entrenador puede aprobarla o ajustarla. | `ReferenciasNutricionalesFactory.calcular` y `ResolverReferenciaNutricionalUseCase` (`APROBAR` o `AJUSTAR`). |
| 14 | Un entrenamiento tiene al menos una rutina; una rutina, al menos un ejercicio; un ejercicio se mide por repeticiones **o** duración, pero no ambas. | `EntrenamientosFactory`, `Entrenamiento`, `Rutina` y `Ejercicio` (`EntrenamientoSinRutinasException`, `RutinaSinEjerciciosException`, `EjercicioSinMedidaValidaException`). |
| 15 | El entrenador solo opera sobre boxeadores vinculados a él. | `AccesoEntrenamientoValidator` y la validación del vínculo en los casos de uso. |
| 16 | El cumplimiento es no negativo y coherente con cómo se mide el ejercicio. | `Ejercicio.completar` (`CumplimientoInvalidoException`, `ValorNegativoException`). |
| 17 | Todo objetivo pertenece a un entrenamiento; el peso objetivo, si existe, es mayor que cero. | `Entrenamiento` y `Objetivo.construirPeso` (`PesoObjetivoInvalidoException`). |
| 18 | Solo el entrenador crea o modifica objetivos; el boxeador únicamente puede consultarlos. | `@Roles(Rol.ENTRENADOR)` en las rutas de escritura y validaciones de acceso en los casos de uso. |
| 19 | Toda lesión tiene boxeador, zona, descripción, gravedad y fecha. | `RegistrarLesionDto` y `LesionesFactory.crear`. |
| 20 | El email es único y válido. | VO `Email` y `EmailYaRegistradoException`. |
| 21 | Un usuario solo accede a las funciones de su rol. | `JwtAuthGuard` + `RolesGuard` + `@Roles(...)`. |
| 22 | Un entrenamiento no puede quedar sin rutinas como consecuencia de una modificación. | Entidad `Entrenamiento` y `EliminarRutinaUseCase` (`EntrenamientoSinRutinasException`). |
| 23 | Una rutina no puede quedar sin ejercicios como consecuencia de una modificación. | Entidad `Rutina` y `AjustarRutinaUseCase` (`RutinaSinEjerciciosException`). |
| 24 | Los ejercicios y rutinas que poseen cumplimiento registrado tienen restricciones de modificación y eliminación, para preservar la actividad realizada. | Entidades `Entrenamiento` y `Rutina`, `AjustarRutinaUseCase` y `EliminarRutinaUseCase`. |
| 25 | Todo entrenamiento de tipo pre-pelea debe contar con una fecha de pelea válida. | Entidad `Entrenamiento`, `EntrenamientosFactory` y `AjustarEntrenamientoUseCase` (`FechaPeleaRequeridaException`). |
| 26 | Toda sugerencia se crea en estado `PENDIENTE` y únicamente puede ser resuelta por el entrenador destinatario. | `SugerenciasRepository.crear`, `SugerenciasService.resolver` y validaciones de rol y pertenencia. |
| 27 | Una sugerencia ya resuelta no puede volver a resolverse. | `SugerenciasService.resolver` y actualización condicional del estado `PENDIENTE` en `SugerenciasRepository` (`409 Conflict`). |
| 28 | Las lesiones activas generan advertencias informativas al entrenador, pero no impiden la asignación o el ajuste del entrenamiento. | `ConsultarAdvertenciasUseCase`, `AsignarEntrenamientoUseCase` y `AjustarEntrenamientoUseCase`. |
| 29 | Las referencias nutricionales pendientes deben ser aprobadas o ajustadas por el entrenador responsable. Una referencia ya resuelta no puede resolverse nuevamente. | `ResolverReferenciaNutricionalUseCase`, validaciones de pertenencia y actualización condicional del repositorio (`ReferenciaNutricionalYaResueltaException`). |

### 5.10 Invariantes

Condiciones que **siempre** deben cumplirse en un agregado:

| N° | Invariante | Cómo se garantiza |
|---|---|---|
| 1 | La categoría de peso pertenece al conjunto fijo y se calcula del último peso. | `categoriaPesoPara` en `MedicionesFactory`. |
| 2 | Al modificar una referencia, la vigente se cierra y se crea una nueva. | `cerrarVigencia` en `ResolverReferenciaNutricionalUseCase`. |
| 3 | Todo entrenamiento tiene un tipo válido. | Enum `TipoEntrenamiento` + validación del DTO. |
| 4 | Un entrenamiento `PRE_PELEA` tiene fecha de pelea. | `Entrenamiento.validarFechas` (`FechaPeleaRequeridaException`). |
| 5 | Toda lesión nace `ACTIVA` con su primer cambio de estado. | `LesionesFactory.crear`. |
| 6 | Cada cambio de estado agrega un registro fechado y nunca sobrescribe el anterior. | `Lesion.cambiarEstado` (solo agrega a `cambiosEstado`). |
| 7 | Toda sugerencia nace `PENDIENTE`. | `SugerenciasRepository.crear` (y el valor por defecto de la columna). |
| 8 | Solo el entrenador resuelve una sugerencia, y una resuelta no se edita. | `@Roles(Rol.ENTRENADOR)` y la resolución condicional a `PENDIENTE` en `SugerenciasService.resolver` (responde 409 si ya fue resuelta). |
| 9 | Todo usuario tiene un rol válido, fijado al crearse. | Atributo `rol` `readonly` en `Usuario`. |
| 10 | Un boxeador tiene un único entrenador. | `vincularEntrenadorSiNoTiene` (operación atómica: solo asigna si no tiene) y `BoxeadorYaVinculadoException`. |

### 5.11 Límites y rangos de validación

Los valores admitidos están centralizados en constantes del dominio, para que el DTO, la entidad y el frontend usen los mismos números:

| Dato | Rango |
|---|---|
| Peso corporal (medición y peso objetivo) | 30 a 250 kg |
| Altura / envergadura | 100 a 250 cm |
| Porcentaje de grasa | 0 a 100 % |
| Perímetro corporal | 10 a 300 cm |
| Calorías | 0 a 9 999,99 kcal |
| Macronutriente | 0 a 999,99 g |
| Series de un ejercicio | 1 a 100 |
| Repeticiones / duración de un ejercicio | 1 a 1 000 repeticiones · 1 a 86 400 segundos |
| Peso de carga de un ejercicio | 0,01 a 500 kg |
| Fechas de un entrenamiento | hasta 2 años desde hoy |
| Tamaño de un entrenamiento | hasta 20 rutinas, 50 ejercicios por rutina y 20 objetivos |
| Lesión | zona hasta 100 caracteres, descripción hasta 255, fecha no futura y no más de 30 años atrás |
| Usuario | nombre y email hasta 100 caracteres |

---
## 6. Arquitectura por capas

Cada módulo está dividido en **tres capas**. Las dependencias van siempre **hacia adentro**: el dominio no conoce a nadie.

```mermaid
flowchart TB
    subgraph INF[infrastructure]
        C[Controllers<br/>entidades ORM · mappers · repositorios]
    end
    subgraph APP[application]
        A[Fachada · casos de uso<br/>DTOs · responses · mappers]
    end
    subgraph DOM[domain]
        D[Entidades · value objects · factories<br/>excepciones · puertos]
    end
    C --> A
    A --> D
    C -.implementa los puertos.-> D
```

| Capa | Qué va | Qué **no** puede importar |
|---|---|---|
| `domain/` | Entidades, value objects, enums, factories, excepciones de negocio, constantes, **interfaces de repositorio** (puertos) | `@nestjs/*`, `typeorm` |
| `application/` | Casos de uso, fachada, DTOs, responses, mappers, validadores de acceso, excepciones de aplicación | `typeorm` |
| `infrastructure/` | Controllers, entidades ORM, mappers ORM, repositorios (adaptadores), módulos de persistencia | — |

La regla central es la **inversión de dependencias**: el dominio define una interfaz (por ejemplo `ILesionesRepository`) y la infraestructura la implementa (`LesionesRepository`). La capa de aplicación depende de la interfaz, no de TypeORM. Por eso se puede probar un caso de uso con un repositorio simulado, sin base de datos.

### 6.1 Estructura interna de un módulo

```text
modules/<módulo>/
├── domain/
│   ├── entities/        entidades y raíces de agregado
│   ├── value-objects/   Email, Perimetros, CantidadNutricional…
│   ├── enums/
│   ├── factories/       XxxFactory (crear y reconstruir)
│   ├── inputs/          datos de entrada tipados para las factories
│   ├── constants/       rangos y límites
│   ├── exceptions/      excepciones de dominio
│   └── ports/           interfaces de repositorio + tokens de inyección
├── application/
│   ├── use-cases/       un caso de uso por acción (método execute)
│   ├── facades/         agrupa los casos de uso del módulo
│   ├── dtos/            validan la forma de lo que entra (class-validator)
│   ├── responses/       forma exacta de lo que sale
│   ├── mappers/         dominio → response
│   ├── services/        validadores de acceso y lógica de aplicación compartida
│   └── exceptions/      excepciones de aplicación
├── infrastructure/
│   ├── persistence/
│   │   ├── entities/    entidades ORM (*.orm-entity.ts)
│   │   ├── mappers/     dominio ⇄ ORM (toOrm / toDomain)
│   │   ├── repositories/ implementaciones de los puertos
│   │   └── <módulo>-persistence.module.ts
│   └── presentation/    controllers
└── <módulo>.module.ts
```

### 6.2 Recorrido de un pedido

Ejemplo: **el boxeador registra una lesión** (`POST /api/boxeadores/:idBoxeador/lesiones`).

```mermaid
sequenceDiagram
    participant H as Cliente HTTP
    participant G as JwtAuthGuard + RolesGuard
    participant C as LesionesController
    participant F as LesionesFacade
    participant U as RegistrarLesionUseCase
    participant D as LesionesFactory / Lesion
    participant R as LesionesRepository
    participant DB as PostgreSQL

    H->>G: POST + token JWT
    G->>C: usuario autenticado (rol BOXEADOR)
    C->>C: ValidationPipe valida el DTO
    C->>F: registrar(id, dto)
    F->>U: execute(...)
    U->>U: ¿el id de la ruta es el del usuario autenticado?
    U->>D: crear(...) aplica las reglas de nacimiento
    U->>R: save(lesion) dentro de runInTransaction
    R->>DB: INSERT lesión + primer cambio de estado
    U-->>H: LesionResponse (el controller no transforma nada)
```

1. **Guards:** `JwtAuthGuard` verifica el token y `RolesGuard` comprueba el rol permitido por `@Roles(...)`.
2. **ValidationPipe global:** valida el DTO (`whitelist` y `forbidNonWhitelisted`: un campo que no está en el DTO responde **400**).
3. **Controller:** solo recibe el pedido y llama a la **fachada**.
4. **Fachada:** delega en el caso de uso. No tiene lógica propia.
5. **Caso de uso:** orquesta: valida el acceso, usa el dominio (factory y entidades), guarda por el repositorio y arma la respuesta.
6. **Dominio:** aplica las reglas de negocio. Si se viola una, lanza una excepción de dominio.
7. **Filtro de excepciones:** convierte cualquier excepción en `{ statusCode, message }`.

### 6.3 Convenciones de nombres

| Pieza | Archivo | Clase |
|---|---|---|
| Entidad | `lesion.entity.ts` | `Lesion` |
| Factory | `lesiones.factory.ts` | `LesionesFactory` |
| Puerto del repositorio | `lesiones-repository.port.ts` | `ILesionesRepository` + `LESIONES_REPOSITORY_TOKEN` |
| Repositorio | `lesiones-repository.adapter.ts` | `LesionesRepository` |
| Entidad ORM | `lesion.orm-entity.ts` | `LesionOrmEntity` |
| Mapper ORM | `lesiones-orm.mapper.ts` | `LesionesOrmMapper` |
| Caso de uso | `registrar-lesion.use-case.ts` | `RegistrarLesionUseCase` |
| Fachada | `lesiones.facade.ts` | `LesionesFacade` |
| DTO / Response | `registrar-lesion.dto.ts`, `lesion.response.ts` | `RegistrarLesionDto`, `LesionResponse` |
| Excepción | `lesion-no-encontrada.exception.ts` | `LesionNoEncontradaException` |

Archivos en `kebab-case`, clases en `PascalCase`, tablas en plural y `snake_case`, columnas en `camelCase`.

### 6.4 Reglas de la capa de dominio

- El estado se lee con **getters** y se cambia con **métodos de negocio** (`completar()`, `marcarRecuperada()`), no con setters. Las reglas de negocio van en el dominio, **no** en el caso de uso ni en el repositorio.
- Lo opcional se tipa `T | null`, igual que en la entidad ORM.
- A otro agregado se lo referencia **por id**. Las listas existen solo dentro del agregado.
- Los **estados derivados se calculan, no se guardan** (`estaRealizado()`, `getEstadoActual()`).
- Los *value objects* tienen constructor privado y se crean con una función estática.

### 6.5 Capa de aplicación

- **Caso de uso:** una clase con **un solo método público**, `execute(...)`. Representa una acción del negocio.
- **Fachada:** agrupa los casos de uso del módulo y **solo delega**. El controller inyecta la fachada, no los casos de uso. Una fachada no llama a otra fachada.
- **DTO:** valida la **forma** de lo que entra (tipos, formato, obligatorios) con `class-validator`. La **regla de negocio** va en el dominio.
- **Response:** el caso de uso arma la respuesta con el *shape* exacto del contrato de la API (fechas `YYYY-MM-DD`). El controller no transforma nada.
- **Validadores de acceso** (`AccesoLesionesValidator`, `AccesoEntrenamientoValidator`, `AccesoEvolucionValidator`): deciden si un usuario puede operar sobre un recurso (el propio boxeador o su entrenador vinculado).

### 6.6 Transacciones: Unit of Work

Si un caso de uso hace **más de una escritura**, va dentro de `runInTransaction`: todas se confirman juntas o ninguna.

```ts
return this.uow.runInTransaction(async () => {
    // todas las escrituras de acá adentro se confirman juntas o ninguna
});
```

- El puerto `IUnitOfWork` (en `shared/application`) lo usa la aplicación sin conocer TypeORM.
- `GestorEntityManager` (en `shared/infrastructure`) guarda la transacción en curso con `AsyncLocalStorage`. Los repositorios usan `this.gestor.actual`, que ya devuelve el `EntityManager` de la transacción si la hay. **No se usa `@InjectRepository`**: lo que se escriba con eso quedaría fuera de la transacción.
- Aplica, entre otros, a: registrar usuario, registrar lesión o cambiar su estado, asignar o modificar entrenamientos y rutinas, y resolver o calcular una referencia nutricional.
- Para evitar condiciones de carrera se usan **bloqueos de escritura** (`findById(id, true)` en lesiones, `bloquearBoxeador` en referencias) y **actualizaciones condicionales** (`aprobarSiPendiente`, `cerrarSiPendiente`, `vincularEntrenadorSiNoTiene`). Los tests de integración los verifican con pedidos simultáneos.

### 6.7 Comunicación entre módulos

- **Leer de otro módulo:** se importa su `XxxPersistenceModule` y se usa su repositorio, o un **puerto de consulta** propio (por ejemplo `IObjetivosQuery`).
- Un módulo no referencia objetos de otro: solo **ids** y datos primitivos.
- Cada módulo exporta en su `XxxPersistenceModule` los tokens de sus repositorios para que otros los inyecten.

### 6.8 Persistencia

- **FK:** se declara el id (`@Column() boxeadorId`) y la relación (`@ManyToOne` + `@JoinColumn`) sobre la misma columna. No se usan `@OneToMany`: los hijos se buscan con otra consulta por FK.
- **Decimales:** `@DecimalColumn({ precision, scale })` devuelve `number` (por defecto `(5, 2)`).
- **Usuario → Entrenador / Boxeador:** comparten la clave primaria. Primero se inserta el usuario y después la especialización con el mismo id, dentro de una transacción.
- **Mapper ORM:** `toOrm()` y `toDomain()`. Al leer usa siempre `reconstruir` / `reconstitute`.
- **QueryBuilder:** las columnas en `camelCase` no necesitan comillas si se escribe `alias.propiedad`; en SQL crudo van entre comillas (`"entrenadorId"`).

---

## 7. Módulos del backend en detalle

### `auth`: registro y login
No es un contexto de negocio: es una responsabilidad técnica que usa el repositorio de usuarios.
- **Registro:** valida que el email sea único, hashea la contraseña con **bcrypt** (10 rondas) y crea un `Boxeador` o un `Entrenador` según el rol, todo en una transacción.
- **Login:** compara la contraseña y emite un **JWT** con `sub` (id del usuario) y `rol`.
- **Puerto `IHasher`:** el hash de contraseñas se invierte detrás de una interfaz (`BcryptHasher`).
- **Rate limiting:** `/auth` limita los intentos por minuto y por IP (configurable con `AUTH_THROTTLE_LIMIT`).

### `usuarios`: perfil y vínculo
- Entidades `Usuario`, `Entrenador`, `Boxeador`; VO `Email`; enum `Sexo`.
- **Vincular:** un entrenador vincula a un boxeador existente por email. La operación es atómica y falla si el boxeador ya tiene entrenador (`BoxeadorYaVinculadoException`).
- **Perfil del boxeador:** lo ve el propio boxeador o su entrenador. Combina los datos del usuario con el historial de mediciones (peso inicial, peso actual, altura, envergadura y **categoría de peso**).
- **Perfil propio y edición:** cualquier usuario autenticado consulta (`GET /usuarios/me`) y actualiza (`PATCH /usuarios/me`) su nombre, su email (único) y, si es boxeador, su sexo.

### `entrenamientos`: el núcleo del negocio
- Agregado `Entrenamiento` (con `Rutina`, `Ejercicio`, `Objetivo`) y `Sugerencia`.
- El **entrenador** asigna y ajusta entrenamientos, agrega o elimina rutinas, define y modifica objetivos y resuelve sugerencias. El **boxeador** consulta, registra el cumplimiento (por ejercicio o por rutina completa) y envía sugerencias.
- **Advertencias de lesiones:** al asignar o ajustar, el sistema consulta las lesiones activas del boxeador y las muestra como advertencia **no bloqueante**.

### `lesiones`: historial de lesiones
- Agregado `Lesion` con su historial `CambioEstadoLesion`.
- El **boxeador** registra lesiones y cambia su estado; el **entrenador** (vinculado) y el boxeador las consultan, con filtro por estado.
- Reglas de fecha: no puede ser futura ni de más de 30 años atrás.

### `monitoreo`: mediciones y nutrición
- **Mediciones:** `MedicionFisica` con `Perimetros`. El boxeador registra y consulta su historial; el entrenador ve la **última medición de cada uno de sus boxeadores**.
- **Nutrición:** `ReferenciaNutricional` y `RegistroConsumo`.
  1. El boxeador pide **calcular** una referencia a partir de un objetivo; queda pendiente de aprobación.
  2. El entrenador la **aprueba** o la **ajusta**; al resolverse, se cierra la vigencia de las anteriores.
  3. El boxeador **registra su consumo** diario.
  4. El **resumen nutricional** de un día muestra los consumos, la referencia vigente y la pendiente.

### `evolucion`: seguimiento (sin entidades propias)
Es un contexto *Core* que **no persiste nada**: compone estadísticas con datos de otros módulos a través de tres **puertos de lectura** (`IMedicionesLector`, `IConsumosLector`, `IEntrenamientosLector`) que implementa un único adaptador (`EvolucionLector`).

**Qué calcula** (para un boxeador y un período `desde`–`hasta`):

| Indicador | Cómo se calcula |
|---|---|
| **Cumplimiento de rutinas** | `completadas / asignadas`, redondeado a porcentaje (0 si no hay rutinas asignadas). Una rutina está completada si **todos** sus ejercicios lo están. Las rutinas entran al período por la **fecha de inicio** de su entrenamiento. |
| **Peso** | Peso inicial y actual del período (primera y última medición dentro del rango), peso objetivo vigente y **porcentaje de avance** hacia el objetivo (0 a 100, sirve para bajar o subir de peso). |
| **Calorías** | Promedio diario de lo consumido (sobre los días con registro; si un día tiene varios registros se suman) frente a la meta diaria vigente (referencia nutricional aprobada). |

**Reglas del período:** sin `hasta` se usa **hoy** (en la zona horaria configurada); sin `desde` se usa el **registro más antiguo** del boxeador (medición, consumo o rutina); si `desde` es posterior a `hasta`, la respuesta es **400**. Las fechas se comparan por día.

**Acceso:** el propio boxeador o su entrenador vinculado; cualquier otro recibe **403**, y si el boxeador no existe, **404**.

**Value objects propios** (`CumplimientoRutinas`, `ProgresoPeso`, `ConsumoCalorico`): concentran las fórmulas, y los casos de uso solo los componen. Por eso las cuentas se prueban con tests unitarios sin base de datos.

**Endpoints:** `GET /api/boxeadores/:idBoxeador/evolucion` (resumen) y `GET /api/evolucion/boxeadores/:idBoxeador/peso` (serie de pesos del período).

### `shared`: kernel compartido
Solo lo que usa más de un módulo: `Medida`, `CategoriaPeso`, `Rol`, el calculador de categorías, las funciones de calendario, las excepciones base (`AppException`, `DomainException`, `ApplicationException`), el filtro global de excepciones, los pipes (`AppValidationPipe`, `ParseIdPipe`), los guards y decoradores de seguridad, el Unit of Work y `@DecimalColumn()`.

---

## 8. Casos de uso

Los casos de uso pertenecen a la capa de aplicación y coordinan las acciones del negocio. Cada caso de uso se implementa mediante una clase que expone un método `execute()`, encargado de coordinar las validaciones, las entidades de dominio y los repositorios necesarios para realizar la operación.

Algunas operaciones, como la gestión de sugerencias y la modificación del perfil propio, se implementan directamente mediante servicios o fachadas de aplicación.

### Auth

| Caso de uso | Qué hace |
|---|---|
| `RegistrarUsuarioUseCase` | Crea un usuario con rol fijo (entrenador o boxeador), validando que el email sea único y que los datos de registro sean válidos. |
| `AutenticarUsuarioUseCase` | Valida las credenciales del usuario y emite el token JWT de acceso. |

### Usuarios

| Caso de uso | Qué hace |
|---|---|
| `VincularBoxeadorAEntrenadorUseCase` | Asocia un boxeador existente a un entrenador, validando las restricciones del vínculo. |
| `ObtenerBoxeadoresDeEntrenadorUseCase` | Lista los boxeadores vinculados a un entrenador. |
| `ObtenerPerfilBoxeadorUseCase` | Devuelve el perfil de un boxeador, incluyendo sus datos personales, categoría de peso, peso inicial, peso actual, altura inicial, envergadura y entrenador vinculado. |
| `ObtenerPerfilUsuarioUseCase` | Devuelve el perfil del usuario autenticado, sea entrenador o boxeador. |

La modificación del perfil propio se implementa mediante el método `actualizarPerfil` de la fachada del módulo Usuarios, sin un caso de uso independiente.

### Entrenamientos

| Caso de uso | Qué hace |
|---|---|
| `AsignarEntrenamientoUseCase` | Asigna un entrenamiento con rutinas, ejercicios y objetivos opcionales a un boxeador vinculado. Valida las reglas de negocio y devuelve advertencias si existen lesiones activas. |
| `AjustarEntrenamientoUseCase` | Modifica el tipo y las fechas de un entrenamiento existente, respetando sus invariantes y verificando los permisos del entrenador responsable. |
| `AgregarRutinaUseCase` | Incorpora una nueva rutina con sus ejercicios a un entrenamiento existente. |
| `AjustarRutinaUseCase` | Permite agregar, editar o eliminar ejercicios de una rutina, respetando las restricciones de cumplimiento y composición mínima. |
| `EliminarRutinaUseCase` | Elimina una rutina siempre que no tenga cumplimiento registrado y que el entrenamiento conserve al menos una rutina. |
| `DefinirObjetivoUseCase` | Establece un objetivo asociado a un entrenamiento, con una descripción obligatoria y un peso objetivo opcional. |
| `ModificarObjetivoUseCase` | Modifica la descripción o el peso de un objetivo existente, validando los permisos del entrenador. |
| `ConsultarObjetivosUseCase` | Consulta los objetivos asociados a un entrenamiento. |
| `ConsultarEntrenamientosUseCase` | Lista los entrenamientos del propio boxeador o de un boxeador vinculado al entrenador autenticado, con filtro opcional por estado. |
| `ObtenerEntrenamientoUseCase` | Devuelve el detalle de un entrenamiento, incluyendo fechas, tipo, estado, rutinas, ejercicios, cumplimiento y objetivos. |
| `RegistrarCumplimientoUseCase` | Registra el cumplimiento de un ejercicio y los valores efectivamente realizados, como peso, repeticiones o segundos, según corresponda. |
| `CompletarRutinaUseCase` | Marca como completada una rutina completa asignada al boxeador. |
| `ConsultarAdvertenciasUseCase` | Consulta las lesiones activas del boxeador y devuelve advertencias informativas antes de ajustar su entrenamiento. |

Las operaciones correspondientes a las sugerencias se implementan mediante `SugerenciasService`, `SugerenciasRepository` y el controlador de sugerencias, en lugar de casos de uso independientes.

| Operación | Qué hace |
|---|---|
| Enviar sugerencia | Permite al boxeador enviar una sugerencia a su entrenador vinculado. La sugerencia se crea en estado `PENDIENTE`. |
| Consultar sugerencias | Permite al boxeador consultar sus sugerencias enviadas y al entrenador consultar las recibidas. |
| Resolver sugerencia | Permite al entrenador destinatario marcar una sugerencia como tomada o no tomada en cuenta. |

### Lesiones

| Caso de uso | Qué hace |
|---|---|
| `RegistrarLesionUseCase` | Registra una lesión del boxeador con su zona, descripción y gravedad. La lesión se crea en estado `ACTIVA`. |
| `ConsultarLesionesUseCase` | Lista las lesiones de un boxeador, con filtro opcional por estado y validación de los permisos de acceso. |
| `ObtenerLesionUseCase` | Devuelve el detalle de una lesión junto con su historial de cambios de estado. |
| `ActualizarEstadoLesionUseCase` | Permite cambiar el estado de una lesión y conservar un registro fechado de la transición. |

### Monitoreo

| Caso de uso | Qué hace |
|---|---|
| `RegistrarMedicionFisicaUseCase` | Registra una nueva medición física del boxeador y calcula automáticamente su categoría de peso mediante las reglas del dominio. |
| `ListarUltimasMedicionesDeEntrenadorUseCase` | Obtiene la última medición física de cada boxeador vinculado al entrenador autenticado. |
| `CalcularReferenciaNutricionalUseCase` | Calcula una referencia nutricional a partir de un objetivo y la última medición física del boxeador. |
| `ResolverReferenciaNutricionalUseCase` | Permite al entrenador responsable aprobar o ajustar una referencia nutricional pendiente, conservando el historial. |
| `RegistrarConsumoUseCase` | Registra las calorías y los macronutrientes consumidos por el boxeador en una fecha determinada. |
| `ObtenerResumenNutricionalUseCase` | Devuelve el resumen nutricional del día seleccionado, incluyendo los registros de consumo, el consumo acumulado, la referencia vigente, la referencia pendiente y el progreso nutricional. |

La consulta del historial de mediciones físicas del propio boxeador se realiza desde `MedicionesController` mediante `MedicionesRepository`, sin un caso de uso independiente.

### Evolución

| Caso de uso | Qué hace |
|---|---|
| `ObtenerEvolucionBoxeadorUseCase` | Obtiene la evolución del boxeador durante un período determinado, incluyendo el cumplimiento de rutinas, la comparación entre peso inicial, actual y objetivo, y el promedio de calorías respecto a la referencia nutricional. |
| `ObtenerEvolucionDePesoUseCase` | Obtiene el historial de pesos registrados por el boxeador dentro de un período determinado, validando que quien consulta sea el propio boxeador o su entrenador vinculado. |

---

## 9. API REST

Todas las rutas llevan el prefijo **`/api`**. Salvo registro y login, **requieren un token JWT** en el encabezado `Authorization: Bearer <token>`. Las rutas se organizan **por recurso** (no por módulo), según el *Contrato de API* del equipo.

### Rutas por recurso

| Método y ruta | Rol | Qué hace |
|---|---|---|
| `POST /auth/registro` | público | Registra un entrenador o un boxeador. |
| `POST /auth/login` | público | Inicia sesión y devuelve el token. |
| `GET /usuarios/me` | cualquiera | Perfil del usuario autenticado. |
| `PATCH /usuarios/me` | cualquiera | Actualiza nombre, email o sexo. |
| `POST /entrenadores/:idEntrenador/boxeadores` | entrenador | Vincula un boxeador. |
| `GET /entrenadores/:idEntrenador/boxeadores` | entrenador | Lista sus boxeadores. |
| `GET /boxeadores/:idBoxeador` | boxeador o su entrenador | Perfil del boxeador. |
| `POST /entrenamientos` | entrenador | Asigna un entrenamiento. |
| `GET /entrenamientos` | boxeador, entrenador | Lista entrenamientos. |
| `GET /entrenamientos/:idEntrenamiento` | boxeador, entrenador | Detalle. |
| `PATCH /entrenamientos/:idEntrenamiento` | entrenador | Ajusta tipo y fechas. |
| `POST /entrenamientos/:idEntrenamiento/rutinas` | entrenador | Agrega una rutina. |
| `GET /entrenamientos/:idEntrenamiento/advertencias` | entrenador | Lesiones activas del boxeador. |
| `POST /entrenamientos/:idEntrenamiento/objetivos` | entrenador | Define un objetivo. |
| `GET /entrenamientos/:idEntrenamiento/objetivos` | entrenador, boxeador | Consulta los objetivos. |
| `PATCH /entrenamientos/:idEntrenamiento/objetivos/:idObjetivo` | entrenador | Modifica un objetivo. |
| `PATCH /rutinas/:idRutina` | entrenador | Ajusta los ejercicios. |
| `DELETE /rutinas/:idRutina` | entrenador | Elimina la rutina. |
| `PATCH /rutinas/:idRutina/cumplimiento` | boxeador | Completa la rutina. |
| `PATCH /rutinas/:idRutina/ejercicios/:idEjercicio/cumplimiento` | boxeador | Registra el cumplimiento de un ejercicio. |
| `POST /boxeadores/:idBoxeador/sugerencias` | boxeador | Envía una sugerencia. |
| `GET /boxeadores/:idBoxeador/sugerencias` | boxeador | Lista las propias. |
| `GET /entrenadores/:idEntrenador/sugerencias` | entrenador | Lista las recibidas. |
| `PATCH /sugerencias/:idSugerencia` | entrenador | Resuelve la sugerencia. |
| `POST /boxeadores/:idBoxeador/lesiones` | boxeador | Registra una lesión. |
| `GET /boxeadores/:idBoxeador/lesiones` | boxeador o su entrenador | Lista las lesiones. |
| `GET /lesiones/:idLesion` | boxeador o su entrenador | Detalle con historial. |
| `PATCH /lesiones/:idLesion/estado` | boxeador | Cambia el estado. |
| `POST /monitoreo/mediciones-fisicas` | boxeador | Registra una medición. |
| `GET /monitoreo/mediciones-fisicas` | boxeador | Historial propio. |
| `GET /monitoreo/mediciones-fisicas/entrenador/:idEntrenador/ultimas` | entrenador | Última medición de cada boxeador. |
| `POST /boxeadores/:idBoxeador/referencias-nutricionales` | boxeador | Calcula una referencia. |
| `PATCH /referencias-nutricionales/:idReferenciaNutricional` | entrenador | Aprueba o ajusta. |
| `POST /boxeadores/:idBoxeador/registros-consumo` | boxeador | Registra un consumo. |
| `GET /boxeadores/:idBoxeador/nutricion` | boxeador o su entrenador | Resumen nutricional. |
| `GET /boxeadores/:idBoxeador/evolucion?desde=&hasta=` | boxeador o su entrenador | Evolución del período. |
| `GET /evolucion/boxeadores/:idBoxeador/peso?desde=&hasta=` | boxeador o su entrenador | Serie de pesos. |

### Ejemplo: evolución de un boxeador

```http
GET /api/boxeadores/7/evolucion?desde=2026-09-01&hasta=2026-10-26
```

```json
{
  "periodo": { "desde": "2026-09-01", "hasta": "2026-10-26" },
  "cumplimientoRutinas": { "asignadas": 20, "completadas": 17, "porcentaje": 85 },
  "peso": { "inicial": 70, "actual": 67.2, "objetivo": 66.7 },
  "nutricion": { "promedioCaloriasDiarias": 2150, "metaCaloriasDiarias": 2200 }
}
```

### Formato de errores

Todos los errores responden con el mismo cuerpo:

```json
{ "statusCode": 409, "message": "El email ya está registrado" }
```

| Código | Cuándo |
|---|---|
| **400** | Datos inválidos: no pasan el DTO o violan una regla del dominio. Un campo desconocido también responde 400. |
| **401** | Falta el token o es inválido. |
| **403** | El rol o el usuario no tienen permiso sobre el recurso. |
| **404** | El recurso no existe. |
| **409** | Conflicto con el estado actual (ya está vinculado, ya fue resuelta, ya está en ese estado). |
| **429** | Demasiados intentos en `/auth`. |
| **500** | Error interno (el detalle no se expone al cliente). |

El filtro global también traduce errores de PostgreSQL (valor fuera de rango, texto demasiado largo, formato de fecha inválido) a respuestas **400** o **409** con mensajes claros.

---
## 10. Frontend

SPA en **React 19 + TypeScript + Vite**. Usa `react-router` para las rutas, **TanStack Query** para los datos del servidor y `axios` como cliente HTTP.

### 10.1 Estructura

```text
frontend/src/
├── app/          App.tsx, router.tsx (todas las rutas), providers.tsx (QueryClient, Auth, Toast)
├── core/
│   ├── api/      instancia de axios, interceptores y getApiErrorMessage()
│   ├── auth/     AuthProvider, useAuth, RequireRole, RedirigirSiHaySesion
│   └── types/    enums del backend (Rol, Sexo, CategoriaPeso…) y tipos compartidos
├── features/     una carpeta por épica: auth, landing, vinculos, entrenamientos,
│   │             sugerencias, lesiones, mediciones, nutricion, evolucion
│   └── <feature>/{api,components,hooks,pages}
├── shared/
│   ├── ui/       Button, Card, Tag, Bar, Table, Field, Empty, ViewHeader, Toast, íconos…
│   ├── layout/   AppShell, Sidebar, BottomTabs, navegación por rol, 404
│   └── utils/    fechas y texto (etiquetaEnum, iniciales)
├── styles/       tokens.css (variables de diseño) y global.css
└── main.tsx
```

La organización **por feature** del frontend refleja a los *bounded contexts* del backend: cada épica tiene su carpeta con su API, sus hooks y sus pantallas.

### 10.2 Pantallas por rol

| Rol | Ruta | Pantalla |
|---|---|---|
| Público | `/`, `/login`, `/registro` | Presentación, inicio de sesión y registro |
| **Boxeador** | `/boxeador/entrenamiento` | Mi entrenamiento: rutinas y ejercicios, con registro de cumplimiento |
| | `/boxeador/lesiones` | Mis lesiones: alta, historial y cambio de estado |
| | `/boxeador/mediciones` | Mis mediciones físicas y su evolución |
| | `/boxeador/nutricion` | Mi nutrición: referencia, consumo del día |
| | `/boxeador/sugerencias` | Sugerencias enviadas y su estado |
| | `/boxeador/evolucion` | Mi evolución en un período |
| | `/boxeador/perfil` | Mi perfil (ver y editar datos) |
| **Entrenador** | `/entrenador/boxeadores` | Mis boxeadores y vinculación de nuevos |
| | `/entrenador/boxeadores/:idBoxeador` | Perfil con pestañas: Resumen, Lesiones, Entrenamientos, Nutrición y Evolución |
| | `/entrenador/sugerencias` | Sugerencias recibidas |
| | `/entrenador/evolucion` | Evolución de un boxeador elegido |
| | `/entrenador/perfil` | Mi perfil |

### 10.3 Reglas del frontend

- **Dependencias entre carpetas:** una feature importa de `core/` y `shared/`. De otra feature, **solo a través de su `index.ts`**, que declara lo público. Nunca importa sus archivos internos.
- **Fechas:** la API manda `YYYY-MM-DD`. Se muestran con `formatearFecha()`, nunca con `new Date(fecha)`, porque en Argentina eso corre la fecha un día hacia atrás.
- **Categoría de peso:** la **calcula el backend**. El frontend no la calcula.
- **Rangos de medidas:** deben coincidir con los del dominio del backend (`rangos-medicion.ts`).
- **Errores:** `getApiErrorMessage(error)` devuelve el `message` que manda el backend, para toasts y formularios.

### 10.4 Sesión

- Los datos de sesión se guardan en `localStorage` (clave `evobox.sesion`) con la forma de la respuesta del login: `{ accessToken, usuario: { idUsuario, nombre, rol } }`.
- El cliente de axios agrega `Authorization: Bearer <token>` a cada pedido. Si el backend responde **401** con sesión iniciada, se cierra la sesión y se vuelve a `/login`.
- `RequireRole` protege las rutas por rol: sin sesión manda a `/login`; con otro rol, al inicio del suyo.

---

## 11. Seguridad

| Medida | Dónde |
|---|---|
| **Contraseñas** con hash bcrypt (10 rondas); nunca se devuelven. | `BcryptHasher` |
| **JWT** firmado con `JWT_SECRET` (mínimo 32 caracteres, validado al arrancar) y con vencimiento configurable. | `AutenticarUsuarioUseCase`, `JwtAuthGuard` |
| **Autorización por rol** con `@Roles(...)` y `RolesGuard`. | Controllers |
| **Autorización por recurso:** además del rol, se verifica que el usuario sea el dueño del recurso o su entrenador vinculado. | Validadores de acceso en los casos de uso |
| **Validación estricta** de entrada: `whitelist` y `forbidNonWhitelisted`; los ids de la ruta se validan con `ParseIdPipe` (rechaza `1e3`, `0x10`, `+3`, etc.). | `AppValidationPipe`, `ParseIdPipe` |
| **Rate limiting** en `/auth`. | `@nestjs/throttler` |
| **Cabeceras de seguridad** y `x-powered-by` desactivado. | `helmet` en `app.config.ts` |
| **CORS** limitado al origen del frontend (`FRONTEND_URL`). | `app.config.ts` |
| **Errores sin filtrar detalles internos:** un error inesperado responde un mensaje genérico. | `AppExceptionFilter` |
| **Variables obligatorias validadas al arrancar:** la app no inicia con una configuración incompleta. | `env.validation.ts` |
| **Sin contraseñas por defecto** en los scripts de base de datos. | `db:setup`, `seed` |

---

## 12. Requisitos e instalación

Antes de empezar se necesita: **Node.js ≥ 24.9** (Jest necesita `require(esm)` nativo; con versiones anteriores los tests fallan; el repo incluye `backend/.nvmrc`), **npm**, **Docker** con Docker Compose y **Git**.

### Backend

```bash
git clone https://github.com/ElisaNardi/PA-Proyecto3.git
cd PA-Proyecto3/backend
npm ci
```

Crear el archivo `.env` a partir del ejemplo y completarlo con valores propios:

```bash
cp .env.example .env            # Linux / macOS
Copy-Item .env.example .env     # Windows (PowerShell)
```

Después, levantar la base y el backend:

```bash
docker compose up -d   # levanta Postgres con los datos de .env (Docker Desktop abierto)
npm run start:dev
```

El backend corre en `http://localhost:3000` con prefijo `/api`. `.env` es privado, no se sube a Git.

### Frontend

Desde la raíz del repo:

```bash
cd frontend
cp .env.example .env   # Windows: Copy-Item .env.example .env
npm ci
npm run dev            # http://localhost:5173
```

El frontend le habla directo al backend con la dirección de `VITE_API_URL` (por defecto `http://localhost:3000/api`). Vite lee el `.env` solo al arrancar: si lo cambiás, reiniciá `npm run dev`.

### Variables de entorno del backend

Se definen en `backend/.env` (modelo en `.env.example`).

| Variable | Para qué sirve |
|---|---|
| `NODE_ENV` | `development` en local. Con `development` las tablas se crean solas (ver sección 7). |
| `DB_HOST`, `DB_PORT`, `DB_NAME` | Dirección de Postgres. Por defecto `localhost`, puerto **5434**, base `EVOBOX`. |
| `DB_USERNAME`, `DB_PASSWORD` | **Obligatorias.** Sin ellas la app no arranca y `docker compose` falla. |
| `PORT` | Puerto del backend (por defecto 3000). |
| `FRONTEND_URL` | Origen permitido por CORS (por defecto `http://localhost:5173`). |
| `JWT_SECRET` | **Obligatoria.** Secreto para firmar los tokens, mínimo 32 caracteres. Se puede generar con `openssl rand -base64 48`. |
| `JWT_EXPIRES_IN` | Duración del token en segundos (por defecto 86400). |
| `APP_TIMEZONE` | Zona horaria con que se calcula "hoy" en nutrición (por defecto `America/Argentina/Buenos_Aires`). |
| `SEED_PASSWORD` | Solo para `npm run seed`: contraseña de los usuarios de prueba (mínimo 8 caracteres). |
| `AUTH_THROTTLE_LIMIT` | Pedidos por minuto y por IP en `/auth` (por defecto 10). |
| `DB_SSL`, `DB_SSL_CA` | Para bases remotas con SSL (por ejemplo Aiven). Con `DB_SSL=true`, `DB_SSL_CA` es obligatoria. |

## 13. Base de datos y despliegue

`docker compose up -d` (desde `backend/`) levanta Postgres con el usuario, contraseña y base definidos en `.env`, persistidos en un volumen — no hace falta crear la base a mano. El puerto del host es `DB_PORT` (por defecto **5434**; dentro del contenedor Postgres sigue en 5432).

**Cómo se crean las tablas:**
- **Desarrollo local:** con `NODE_ENV=development` y la base llamada `EVOBOX`, TypeORM sincroniza las tablas con las entidades cada vez que arranca el backend. No hace falta correr nada más. Si cambia una entidad, las columnas se ajustan solas al reiniciar.
- **Base nueva en otro entorno (por ejemplo, producción):** la sincronización automática está apagada. Para crear las tablas una sola vez, compilar y correr `npm run build` y después `npm run db:init-schema`. El script se niega a correr si la base ya tiene tablas, para no pisar datos.
- **Pruebas e2e:** usan su propia base desechable (ver sección 8).

Todavía no hay migraciones de TypeORM: los cambios de esquema en una base ya creada requieren coordinación con el equipo. **No usar `synchronize: true` en producción.**

**Scripts** (desde `backend/`; leen las credenciales solo del `.env`, no hay contraseñas por defecto):

```bash
npm run db:setup       # crea la base si no existe (necesita DB_USERNAME y DB_PASSWORD)
npm run seed           # crea usuarios de prueba, idempotente; requiere que las tablas ya existan
```

`npm run seed` usa `SEED_PASSWORD` del `.env`. Si preferís pasarla en el comando:

```bash
SEED_PASSWORD=<mín. 8 caracteres> npm run seed          # Linux / macOS
$env:SEED_PASSWORD="<mín. 8 caracteres>"; npm run seed  # Windows (PowerShell)
```

Crea tres usuarios con esa contraseña: `entrenador@example.com`, `boxeador@example.com` y `boxeadora@example.com`.

### Despliegue

Para una base remota nueva: definir `NODE_ENV=production`, las variables `DB_*` (con `DB_SSL=true` y `DB_SSL_CA` si corresponde), `JWT_SECRET` y `FRONTEND_URL` del frontend publicado; luego, desde `backend/`:

```bash
npm ci
npm run build
npm run db:init-schema   # solo la primera vez, en una base vacía
npm run start:prod
```

Para el frontend, `npm run build` genera la carpeta `dist/` y `VITE_API_URL` debe apuntar a la dirección pública del backend (con `/api`) en el momento de compilar.

## 14. Testing

### Estrategia: qué se prueba en cada capa

| Capa | Qué se prueba | Cómo |
|---|---|---|
| **Dominio** (entidades, value objects, factories) | Las reglas de negocio y las invariantes: estados derivados, validaciones, cálculos (categoría de peso, referencia nutricional, fórmulas de evolución). | Tests unitarios **sin mocks**, al lado de cada archivo (`*.spec.ts`). |
| **Aplicación** (casos de uso, validadores, DTOs) | La orquestación y los permisos: que se cumpla el flujo, que se lancen las excepciones correctas y que cada rol vea solo lo suyo. | Tests unitarios con **repositorios simulados**. |
| **Presentación** (controllers, guards) | Que los parámetros se validen y se deleguen bien, y que los guards respeten los roles. | Tests unitarios de controllers y guards. |
| **Sistema completo** | Los flujos reales contra una base de datos: columnas, restricciones, transacciones y concurrencia. | Tests de integración con supertest y un Postgres desechable. |

Se prioriza probar las **reglas de negocio**, no solo los endpoints.

Desde `backend/`:

```bash
npm test               # unitarios (mocks, sin base de datos ni Docker)
npm run test:cov       # unitarios con cobertura
npm run test:e2e       # integración (e2e) con base de datos real: requiere Docker corriendo
npm run build
npm run lint
```

### Unitarios (`src/**/*.spec.ts`)
Prueban cada pieza aislada (use cases, DTOs, pipes, dominio) con mocks. Son rápidos y no necesitan Docker.
`npm test` **no** ejecuta los e2e.

### Integración / e2e (`backend/test/*.e2e-spec.ts`)
Levantan el `AppModule` real con `configurarApp(app)` (la misma configuración HTTP que `main.ts`) y hacen pedidos HTTP reales
con supertest contra un **Postgres 18 desechable** (`@testcontainers/postgresql`). Cubren lo que los mocks no detectan:
columnas y tipos reales, restricciones de la base, transacciones, bloqueos y condiciones de carrera.

- **Requisito: Docker corriendo.** El contenedor se crea en un `globalSetup` y se destruye en un `globalTeardown`, en un puerto
  aleatorio: nunca usa `evobox-db` ni el puerto 5434. Si Docker no está disponible, la suite falla con un mensaje explicativo.
- El entorno de test (`test/setup/entorno-test.ts`) usa un `JWT_SECRET` propio, `DB_SYNCHRONIZE=true` (solo se respeta con `NODE_ENV=test`)
  y sube `AUTH_THROTTLE_LIMIT` (el rate limiting sigue activo; el límite se configura por `.env`, por defecto 10 por minuto).
- Las suites corren en serie y cada una limpia las tablas (`TRUNCATE ... RESTART IDENTITY CASCADE`) antes de cada test.
- Helpers reutilizables en `test/helpers/` (`crearEntrenador`, `crearBoxeador`, `vincular`, `asignarPlan`, `calcularMeta`, etc.).

Suites:

| Archivo | Qué cubre |
|---|---|
| `flujo-principal.e2e-spec.ts` | Smoke: registro → login → vincular → plan → cumplimiento → medición → consumo → meta → aprobar → evolución |
| `validaciones.e2e-spec.ts` | C-01 (valor límite 249.99), A-05 (máximo + 0.01 / INT_MAX + 1 → 400), A-06 (fechas con hora), ids inválidos |
| `concurrencia.e2e-spec.ts` | A-01, A-02, A-03, cálculo de meta, lesiones y sugerencias con pedidos simultáneos (`Promise.all`) |

Priorizar tests de reglas de negocio, no solo de endpoints (ver `Análisis orientado a DDD`).

## 15. Trabajo con Git

Rama propia por feature, nunca directo sobre `main`:

```bash
git switch main && git pull origin main
git switch -c feature/nombre-descriptivo
# ... commits ...
git push -u origin feature/nombre-descriptivo
```

Commits: `feat:` `fix:` `test:` `refactor:` `docs:` `chore:`. No subir `.env`, `node_modules` ni `dist`. Avisar cambios que afecten a otro módulo. `npm run build && npm run test` antes de abrir PR.

## 16. Decisiones de diseño y sus justificaciones

Esta sección explica **por qué** se diseñó así, **qué se evitó** y **qué consecuencias** tiene cada decisión.

| # | Decisión | Por qué | Qué se evitó | Consecuencia |
|---|---|---|---|---|
| 1 | **Un bounded context = un módulo del backend**, dueño de sus datos. | El lenguaje del negocio cambia según el área (el "peso" no significa lo mismo en una medición, un objetivo o un ejercicio). Aislar cada modelo evita mezclar significados. | Un único modelo global con todas las entidades juntas y relaciones cruzadas. | Cada módulo se entiende y se prueba por separado. Para integrarlos hay que pasar por puertos o por ids, lo que exige un poco más de código. |
| 2 | **Capas con inversión de dependencias** (puertos y adaptadores): el dominio define interfaces y la infraestructura las implementa. | Las reglas de negocio son lo más valioso y no deben depender del framework ni de la base de datos. | Que las entidades o los casos de uso usen TypeORM directamente. | Los casos de uso se prueban con repositorios simulados, sin base de datos ni Docker. Cambiar de ORM no toca el dominio. |
| 3 | **Un caso de uso por acción** (`execute`) y una **fachada** por módulo que solo delega. | Cada acción del negocio queda explícita, con su nombre del lenguaje ubicuo, y es fácil de ubicar y probar. | Controllers con lógica, o servicios "gordos" con muchos métodos. | Más archivos, pero pequeños y con una sola responsabilidad. El controller depende de una sola clase (la fachada). |
| 4 | **Estados derivados, no guardados** (`Entrenamiento.getEstado()`, `Lesion.getEstadoActual()`). | Lo que se puede deducir de otros datos se calcula, así nunca queda inconsistente. | Una columna `estado` que alguien tenga que mantener sincronizada con las rutinas o el historial. | El estado siempre es correcto. Cuesta un cálculo al leer, que con estos volúmenes es insignificante. |
| 5 | **Historiales *append-only*** (mediciones, cambios de estado de lesiones, vigencias de referencias nutricionales). | Para evaluar la evolución hace falta conservar todo el pasado: corregir un dato no puede borrar lo anterior. | Editar o sobrescribir registros. | Un error se corrige con un registro nuevo. La base crece, pero la historia es siempre reconstruible. |
| 6 | **La categoría de peso se calcula en el dominio**, nunca viene del cliente. | Es una regla de negocio: debe ser la misma para todos y no manipulable desde afuera. | Aceptar la categoría en el pedido o calcularla en el frontend. | Una sola fuente de verdad (`categoriaPesoPara`). El frontend solo la muestra. |
| 7 | **`evolucion` no tiene entidades propias** y lee de otros módulos por puertos. | La evolución es una *vista* sobre datos que otros contextos poseen. Duplicarlos generaría datos que se desactualizan. | Copiar mediciones, consumos y rutinas dentro de Evolución. | No hay datos duplicados. Si cambia otro módulo, solo se ajusta el adaptador (`EvolucionLector`), no la lógica de cálculo. |
| 8 | **Las fórmulas de evolución están en value objects** (`CumplimientoRutinas`, `ProgresoPeso`, `ConsumoCalorico`). | Concentrar los cálculos en objetos pequeños los hace fáciles de probar y de explicar. | Calcular porcentajes dentro del caso de uso o del controller. | Las cuentas se prueban con tests unitarios puros, sin mocks. |
| 9 | **Unit of Work con `AsyncLocalStorage`**: los repositorios usan siempre `gestor.actual`. | Varias escrituras de una misma acción deben confirmarse juntas o ninguna, sin pasar la transacción como parámetro por todas las capas. | Pasar el `EntityManager` a mano o usar `@InjectRepository` (quedaría fuera de la transacción). | El código de los casos de uso queda limpio. Hay que respetar la regla de no usar `@InjectRepository`. |
| 10 | **Concurrencia resuelta en la base**: bloqueos de escritura y actualizaciones condicionales. | Dos pedidos simultáneos no deben duplicar un cambio de estado ni resolver dos veces una referencia. | Chequear en memoria y escribir después (hay una ventana de carrera). | Los tests de integración lo comprueban con `Promise.all`. |
| 11 | **Validación en dos niveles:** el DTO valida la *forma*; el dominio valida las *reglas*. | Son dos preguntas distintas: "¿llegó bien armado?" y "¿tiene sentido para el negocio?". | Repetir reglas de negocio en el DTO o confiar solo en el DTO. | Una regla vive en un solo lugar y se cumple aunque se llame al dominio desde otro punto de entrada. |
| 12 | **Referencia nutricional calculada y luego aprobada por el entrenador**, con vigencia. | El sistema propone con una fórmula simple, pero la autoridad es el entrenador. Cerrar la vigencia y crear una nueva conserva el historial. | Un valor fijo editable, o aplicar la referencia sin aprobación. | El boxeador no tiene referencia vigente hasta que se aprueba. Se pueden comparar consumos contra la meta de cada período. |
| 13 | **Las lesiones activas son una advertencia *no bloqueante*** al asignar un entrenamiento. | El negocio dice que la decisión es del entrenador: el sistema informa, no impide. | Bloquear la asignación si hay una lesión activa. | El entrenador mantiene la autoridad. La advertencia no se puede ignorar sin verla. |
| 14 | **Fechas de calendario guardadas a las 00:00 UTC** y "hoy" según una zona horaria configurable (`APP_TIMEZONE`). | Evita que una fecha `YYYY-MM-DD` se corra de día según la hora del servidor o del navegador. | Guardar fechas con hora local. | Las reglas de "no futura" son coherentes. El frontend debe mostrar las fechas con `formatearFecha()`. |
| 15 | **Pruebas de integración con un Postgres desechable** (Testcontainers). | Los mocks no detectan problemas de columnas, restricciones, transacciones ni condiciones de carrera. | Probar solo con mocks, o contra la base de desarrollo. | Mayor confianza. Requieren Docker y tardan más que los unitarios. |
| 16 | **Agregados pequeños, referenciados por id.** | Un agregado grande obliga a cargar y bloquear demasiado. Con ids se mantienen independientes. | Que `Entrenamiento` contenga al `Boxeador` o a las lesiones. | Para combinar datos de varios agregados se hace en la capa de aplicación o con un puerto de lectura. |

---

## 17. Estado actual y mejoras posibles

### 17.1 Qué está implementado

Las historias de usuario de todas las épicas están implementadas en backend y frontend, con persistencia en PostgreSQL:

| Épica | Qué incluye |
|---|---|
| Autenticación y usuarios | Registro y login con JWT, vínculo entrenador-boxeador, perfil del boxeador (con su categoría de peso), perfil propio y edición de datos |
| Entrenamientos | Asignar entrenamientos con rutinas, ejercicios y objetivos; completar rutinas y registrar cumplimiento; advertencias por lesiones; ajustar entrenamientos |
| Sugerencias | El boxeador envía sugerencias y el entrenador las marca como tomadas o no tomadas en cuenta |
| Lesiones | Registrar lesiones, consultarlas y cambiar su estado con historial |
| Mediciones | Registrar mediciones físicas (la categoría de peso la calcula el backend) y ver el historial |
| Nutrición | Registrar consumos, calcular la referencia nutricional y aprobarla o ajustarla |
| Evolución | El boxeador ve su evolución y el entrenador la de cada boxeador vinculado: cumplimiento de rutinas, peso y calorías de un período |

Se cubre con alrededor de **500 tests unitarios** (`npm test`) y con una suite de **integración e2e** contra una base real (`npm run test:e2e`).

### 17.2 Deuda Técnica

Son mejoras de diseño identificadas, no fallas de funcionamiento. Se listan para dejar claro hacia dónde evolucionaría el proyecto:

- **Migraciones de TypeORM.** Hoy el esquema se crea con `synchronize` en desarrollo y con `db:init-schema` en una base nueva. Para cambiar el esquema de una base ya creada hace falta configurar migraciones.
- **Consistencia con el patrón de casos de uso.** Las sugerencias se gestionan con un servicio y un repositorio, y la edición del perfil (`actualizarPerfil`) está dentro de la fachada de `usuarios`. Para alinearlos con el resto, convendría pasarlos a casos de uso (`EnviarSugerenciaUseCase`, `ResolverSugerenciaUseCase`, `ActualizarPerfilUseCase`) y que la fachada solo delegue.
- **Dominio sin acceso a datos.** `Boxeador` conserva un atributo `repo` y un método `existeEmailEnOtraCuenta` que acceden a la base desde el dominio y no se usan: la unicidad del email ya se valida en la aplicación. Deberían eliminarse para respetar que el dominio no depende de la persistencia.
- **Dirección de las dependencias entre módulos.** `usuarios` consulta el historial de `monitoreo` para derivar el perfil del boxeador, y `MedicionesController` lee el historial directamente del repositorio en lugar de pasar por un caso de uso. Se podría resolver con un puerto de consulta propio de `usuarios`.
- **Peso y altura iniciales.** Se derivan de la primera medición cuando el boxeador todavía no los tiene. Podrían fijarse al registrar la primera medición.
- **Meta calórica histórica.** Evolución toma la referencia vigente en la fecha consultada, pero `monitoreo` solo expone la referencia vigente hoy; un período muy antiguo depende de que las vigencias se hayan cerrado correctamente.
- **Rutinas por período.** Una rutina no tiene fecha propia: cuenta en el período según la fecha de inicio de su entrenamiento.
- **Categorías de peso.** El enum define 17 categorías y el cálculo usa nueve; sería necesario decidir si se completa la tabla.
- **Tests del frontend.** El frontend se valida con `build` y `lint`, pero no tiene tests automáticos.

---

## 18. Épicas, historias de usuario y equipo

| Épica | Historias de usuario | Responsable |
|---|---|---|
| **1. Entrenamientos y rutinas** | HU-01 Asignar entrenamiento · HU-02 Definir objetivos · HU-03 Consultar mi entrenamiento · HU-04 Registrar cumplimiento de rutinas · HU-05 Ajustar entrenamiento | Elisa |
| **2. Sugerencias** | HU-06 Enviar sugerencia · HU-07 Resolver sugerencia | Santiago |
| **3. Historial de lesiones** | HU-08 Registrar lesión · HU-09 Actualizar estado de lesión · HU-10 Consultar lesiones y advertencia al asignar una rutina | Juan Cruz|
| **4. Medición física** | HU-11 Registrar medición física · HU-12 Consultar mediciones y evolución | Trinidad |
| **5. Monitoreo nutricional** | HU-13 Obtener referencia calórica · HU-14 Registrar consumo · HU-15 Supervisar nutrición | Agustin |
| **6. Evolución** | HU-16 Ver mi evolución · HU-17 Seguir la evolución del boxeador | Santiago |
| **7. Transversal** | HU-18 Acceso por rol · HU-19 Vincular entrenador y boxeador | Juan Cruz |

### Documentación del equipo

El material de referencia que complementa este README: PA - Proyecto 3 - Albarracin, Magallanes, Mansilla, Nardi, Olguin
https://docs.google.com/document/d/1fyvbA5tTeo1I6CpBXScXiX3O1nP7WmhG/edit

---

**Proyecto académico — Programación Avanzada, UTN FRVM, 2026.**

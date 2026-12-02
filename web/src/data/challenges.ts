// Archivo único de retos. Edita aquí el contenido de cada puerta.
//
// Hilo conductor:
//   Semana 1 · Rust puro (carpeta `rust/dia-XX`).
//   Semana 2 · "Libro de visitas": tu primer contrato Soroban (carpeta `contratos/`).
//   Semana 3 · "La Chanchita": una colecta entre amigos con tokens reales en testnet.
//   Semana 4 · La dApp de La Chanchita (carpeta `dapp/`) y graduación.
//
// Todo vive en UN repo público de GitHub (p. ej. `tu-usuario/advent-of-soroban`).
// El récord del participante es un commit por día en ese repo.

/** Fecha simulada para desarrollo (VITE_FECHA_SIMULADA=2026-12-10). Sin definir = fecha real. */
export const FECHA_SIMULADA: string | null = import.meta.env.VITE_FECHA_SIMULADA || null;

export const ANIO = 2026;
export const MES_DICIEMBRE = 11; // 0-indexado

export type Semana = 1 | 2 | 3 | 4;
export type Dificultad = "Fácil" | "Media" | "Difícil";

export interface NivelReto {
  descripcion: string;
  codigo?: string;
}

export interface Recurso {
  titulo: string;
  url: string;
}

export interface Challenge {
  dia: number;
  titulo: string;
  semana: Semana;
  esDiaDePena: boolean;
  dificultad: Dificultad;
  /** Explicación de ~5 minutos. Los párrafos se separan con una línea en blanco. */
  concepto: string;
  retos: { pena: NivelReto; builder: NivelReto; legendaria: NivelReto };
  pistas: string[];
  criterioExito: string;
  /** Qué subir al repo y dónde. */
  entrega: string;
  recursos: Recurso[];
}

export const SEMANAS: Record<Semana, { nombre: string; dias: string; proyecto: string }> = {
  1: { nombre: "Rust sin dolor", dias: "1–7", proyecto: "Ejercicios de Rust en rust/dia-XX" },
  2: { nombre: "Tu primer contrato", dias: "8–14", proyecto: "Libro de visitas en Soroban" },
  3: { nombre: "Contratos de verdad", dias: "15–21", proyecto: "La Chanchita: colecta con tokens" },
  4: { nombre: "Tu dApp y graduación", dias: "22–30", proyecto: "La dApp de La Chanchita" },
};

const RUST_ES = "https://book.rustlang-es.org";
const DOCS = "https://developers.stellar.org/docs";

type Contenido = Omit<Challenge, "dia" | "semana" | "esDiaDePena">;

const RETOS: Record<number, Contenido> = {
  // ───────────────────────── Semana 1 · Rust sin dolor ─────────────────────────
  1: {
    titulo: "Hola, Rust",
    dificultad: "Fácil",
    concepto: `Rust es el lenguaje de los smart contracts de Stellar. Lo compila \`rustc\`, pero casi nunca lo llamas directo: usas Cargo, que crea proyectos, descarga dependencias, compila y corre los tests.

Instala Rust con rustup (https://rustup.rs). Luego \`cargo new --lib dia-01\` crea una librería con \`Cargo.toml\` (nombre y dependencias) y \`src/lib.rs\` (tu código). Una librería no tiene \`main\`: la pruebas con tests.

Un test es una función marcada con \`#[test]\`. \`cargo test\` las encuentra, las ejecuta y te dice cuáles pasaron. Así vas a comprobar todos los retos del calendario: si \`cargo test\` está en verde, vas bien.

Hoy también arrancas tu repo. Crea en GitHub un repo público llamado \`advent-of-soroban\`, clónalo y trabaja dentro de él. Cada día harás al menos un commit: ese es tu récord.`,
    retos: {
      pena: {
        descripcion: "Crea el repo del reto y, dentro, la librería `rust/dia-01` con `cargo new --lib rust/dia-01`. Implementa `saludo` para que el test pase.",
        codigo: `// rust/dia-01/src/lib.rs
pub fn saludo(nombre: &str) -> String {
    // TODO: devuelve "¡Hola, <nombre>!" (pista: format!)
    todo!()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn saluda_por_nombre() {
        assert_eq!(saludo("Ana"), "¡Hola, Ana!");
    }
}`,
      },
      builder: {
        descripcion: "Agrega `saludo_en(nombre, idioma)` que responda en español (\"es\"), inglés (\"en\") y portugués (\"pt\"), con español por defecto. Escribe un test por idioma.",
        codigo: `pub fn saludo_en(nombre: &str, idioma: &str) -> String {
    match idioma {
        // TODO: "en" => ..., "pt" => ...
        _ => saludo(nombre),
    }
}`,
      },
      legendaria: {
        descripcion: "Convierte el proyecto en una CLI: agrega `src/main.rs` que lea el nombre de los argumentos (`std::env::args`) y use tu librería. `cargo run -- Ana` debe imprimir `¡Hola, Ana!`. Si no hay argumento, imprime cómo usarla.",
      },
    },
    pistas: [
      "`format!(\"¡Hola, {nombre}!\")` construye un String igual que println!, pero sin imprimir.",
      "`&str` es un texto prestado; `String` es un texto que te pertenece. La función recibe `&str` y devuelve `String`.",
      "Si `cargo` no se reconoce, cierra y abre la terminal después de instalar rustup.",
    ],
    criterioExito: "`cargo test` en `rust/dia-01` pasa en verde y el repo público ya tiene tu primer commit.",
    entrega: "Commit en `rust/dia-01/` con un mensaje como `dia 01: hola rust`.",
    recursos: [
      { titulo: "Instalar Rust (rustup)", url: "https://rustup.rs" },
      { titulo: "El libro de Rust · Hola, Cargo", url: `${RUST_ES}/ch01-03-hello-cargo.html` },
      { titulo: "El libro de Rust · Escribir tests", url: `${RUST_ES}/ch11-01-writing-tests.html` },
    ],
  },
  2: {
    titulo: "Variables y mutabilidad",
    dificultad: "Fácil",
    concepto: `En Rust las variables son inmutables por defecto: \`let x = 5;\` no se puede cambiar. Si necesitas modificarla, lo declaras: \`let mut x = 5;\`. Esto hace explícito qué partes de tu programa cambian de estado, algo clave en un contrato.

Los enteros tienen tamaño y signo: \`u32\` (sin signo, 32 bits), \`i128\` (con signo, 128 bits), etc. En Stellar los montos de tokens son \`i128\` y se expresan en la unidad mínima: 1 XLM = 10 000 000 stroops (7 decimales). Nada de decimales flotantes con dinero.

¿Qué pasa si una suma se pasa del máximo? En modo debug Rust se detiene con un panic; en release, salvo que actives \`overflow-checks\`, "da la vuelta". Por eso existen \`checked_add\` (devuelve None si se desborda) y \`saturating_add\` (se queda en el máximo).

Las constantes se escriben con \`const NOMBRE: Tipo = valor;\` y en MAYÚSCULAS.`,
    retos: {
      pena: {
        descripcion: "En `rust/dia-02`, implementa `contar_pares(hasta)` usando un bucle y una variable `mut`.",
        codigo: `pub fn contar_pares(hasta: u32) -> u32 {
    let mut cuenta = 0;
    // TODO: recorre 1..=hasta y suma 1 por cada número par
    cuenta
}

#[test]
fn cuenta_pares() {
    assert_eq!(contar_pares(10), 5);
    assert_eq!(contar_pares(0), 0);
}`,
      },
      builder: {
        descripcion: "Agrega la constante `STROOPS_POR_XLM: i128 = 10_000_000` y la función `stroops_a_xlm(stroops: i128) -> (i128, i128)` que devuelva la parte entera y el resto. Prueba con 25_000_000 (2 XLM y 5 000 000 stroops) y con 0.",
      },
      legendaria: {
        descripcion: "Escribe `suma_segura(a: u32, b: u32) -> Option<u32>` con `checked_add` y `suma_tope(a, b) -> u32` con `saturating_add`. Demuestra con tests qué devuelve cada una con `u32::MAX`, y explica en un comentario por qué en un contrato preferirías fallar antes que saturar.",
      },
    },
    pistas: [
      "`n % 2 == 0` te dice si un número es par.",
      "Una función puede devolver una tupla: `(entero, resto)`. Usa `/` y `%`.",
      "Los guiones bajos en números (`10_000_000`) son solo para leer mejor.",
    ],
    criterioExito: "`cargo test` en `rust/dia-02` pasa en verde, incluidos los casos borde (0 y valores máximos).",
    entrega: "Commit en `rust/dia-02/`.",
    recursos: [
      { titulo: "El libro de Rust · Variables y mutabilidad", url: `${RUST_ES}/ch03-01-variables-and-mutability.html` },
      { titulo: "El libro de Rust · Tipos de datos", url: `${RUST_ES}/ch03-02-data-types.html` },
      { titulo: "Stellar · Lumens y stroops", url: `${DOCS}/learn/fundamentals/lumens` },
    ],
  },
  3: {
    titulo: "Ownership sin miedo",
    dificultad: "Media",
    concepto: `Ownership es la idea que hace único a Rust: cada valor tiene un solo dueño, y cuando el dueño sale de alcance el valor se libera. Si pasas un \`String\` o un \`Vec\` a una función "por valor", lo mueves: la variable original ya no se puede usar.

Para usar un valor sin quitárselo a su dueño, lo prestas con una referencia: \`&valor\` (solo lectura, puede haber muchas) o \`&mut valor\` (escritura, solo una a la vez). Esa regla, revisada en tiempo de compilación, elimina errores de memoria y condiciones de carrera.

Cuando el compilador te diga "borrow of moved value", casi siempre la solución es cambiar la firma de la función para que reciba una referencia (\`&[T]\`, \`&str\`) en vez del valor.

En Soroban verás \`&Env\`, \`&Address\` y \`&String\` todo el tiempo: los clientes de contratos reciben referencias por esta misma razón.`,
    retos: {
      pena: {
        descripcion: "Este código no compila porque `total_letras` se queda con el vector. Arregla SOLO la firma (y lo mínimo necesario) para que el test compile y pase.",
        codigo: `pub fn total_letras(palabras: Vec<String>) -> usize {
    palabras.iter().map(|p| p.len()).sum()
}

#[test]
fn no_pierdo_mis_palabras() {
    let palabras = vec![String::from("Inti"), String::from("Raymi")];
    let n = total_letras(palabras);
    assert_eq!(n, 9);
    assert_eq!(palabras.len(), 2); // ❌ borrow of moved value
}`,
      },
      builder: {
        descripcion: "Escribe `gritar(texto: &mut String)` que convierta el texto a mayúsculas y le agregue \"!\" sin crear un String nuevo fuera de la función. Pruébalo con un test.",
      },
      legendaria: {
        descripcion: "Implementa `mas_larga<'a>(a: &'a str, b: &'a str) -> &'a str`. Explica en comentarios qué significa `'a` y escribe un test que demuestre por qué el compilador rechazaría usar el resultado después de que una de las entradas deje de existir (puedes dejarlo comentado con el error).",
      },
    },
    pistas: [
      "`&[String]` acepta un préstamo de un `Vec<String>`: llama `total_letras(&palabras)`.",
      "`*texto = texto.to_uppercase();` reemplaza el contenido a través de la referencia mutable.",
      "Lee el error completo de `cargo build`: Rust suele sugerir el arreglo exacto.",
    ],
    criterioExito: "El test original compila y pasa sin clonar el vector, y puedes explicar por qué antes fallaba.",
    entrega: "Commit en `rust/dia-03/` con una nota en el mensaje sobre qué aprendiste del borrow checker.",
    recursos: [
      { titulo: "El libro de Rust · ¿Qué es ownership?", url: `${RUST_ES}/ch04-01-what-is-ownership.html` },
      { titulo: "El libro de Rust · Referencias y préstamos", url: `${RUST_ES}/ch04-02-references-and-borrowing.html` },
    ],
  },
  4: {
    titulo: "Structs y enums",
    dificultad: "Media",
    concepto: `Un \`struct\` agrupa datos relacionados con nombre: \`struct Billetera { duenio: String, saldo: u64 }\`. Con un bloque \`impl\` le agregas métodos: los que reciben \`&self\` leen, los que reciben \`&mut self\` modifican.

Un \`enum\` representa "una de varias opciones", y cada variante puede llevar datos: \`enum Operacion { Deposito(u64), Retiro(u64) }\`. Con \`match\` tratas cada caso, y el compilador te obliga a no olvidar ninguno.

En Soroban usarás exactamente esto: los datos que guarda un contrato son structs y enums marcados con \`#[contracttype]\`, y las claves de almacenamiento suelen ser un enum (\`DataKey::Saldo(Address)\`).

Un ejemplo real: la red Stellar se identifica con un "passphrase". Testnet usa \`Test SDF Network ; September 2015\` y mainnet \`Public Global Stellar Network ; September 2015\`.`,
    retos: {
      pena: {
        descripcion: "Completa la `Billetera`: `nueva`, `depositar` y `retirar` (que devuelve false si no alcanza el saldo).",
        codigo: `pub struct Billetera {
    pub duenio: String,
    pub saldo: u64,
}

impl Billetera {
    pub fn nueva(duenio: &str) -> Self { todo!() }
    pub fn depositar(&mut self, monto: u64) { todo!() }
    pub fn retirar(&mut self, monto: u64) -> bool { todo!() }
}

#[test]
fn deposita_y_retira() {
    let mut b = Billetera::nueva("Ana");
    b.depositar(100);
    assert!(b.retirar(40));
    assert!(!b.retirar(100));
    assert_eq!(b.saldo, 60);
}`,
      },
      builder: {
        descripcion: "Agrega `enum Red { Testnet, Mainnet }` con un método `passphrase(&self) -> &'static str`, y `enum Operacion { Deposito(u64), Retiro(u64) }` con `Billetera::aplicar(&mut self, ops: &[Operacion])`. Prueba una secuencia de operaciones.",
      },
      legendaria: {
        descripcion: "Haz que `aplicar` devuelva un historial `Vec<Movimiento>` (struct con operación y saldo resultante), deriva `Debug, Clone, PartialEq` donde corresponda e implementa `std::fmt::Display` para `Billetera` (\"Ana: 60 stroops\").",
      },
    },
    pistas: [
      "`Self { duenio: duenio.to_string(), saldo: 0 }` construye la billetera.",
      "En `match op { Operacion::Deposito(m) => ..., Operacion::Retiro(m) => ... }` el valor `m` viene dentro de la variante.",
      "`&'static str` es un texto que vive todo el programa, como los literales entre comillas.",
    ],
    criterioExito: "`cargo test` pasa en verde y tu `match` cubre todas las variantes sin usar `_`.",
    entrega: "Commit en `rust/dia-04/`.",
    recursos: [
      { titulo: "El libro de Rust · Structs", url: `${RUST_ES}/ch05-01-defining-structs.html` },
      { titulo: "El libro de Rust · Enums y match", url: `${RUST_ES}/ch06-01-defining-an-enum.html` },
    ],
  },
  5: {
    titulo: "Result y Option",
    dificultad: "Media",
    concepto: `Rust no tiene null ni excepciones. Si algo puede faltar, devuelves \`Option<T>\` (\`Some(valor)\` o \`None\`). Si algo puede fallar, devuelves \`Result<T, E>\` (\`Ok(valor)\` o \`Err(error)\`). El tipo de retorno avisa a quien llama que debe manejar el caso malo.

El operador \`?\` propaga errores: \`let x = algo()?;\` devuelve el error inmediatamente si \`algo()\` falló. Así encadenas pasos sin anidar \`match\`.

Define tus errores como un enum (\`enum ErrorBilletera { MontoCero, SaldoInsuficiente }\`): es más claro que un texto y se puede comparar en tests.

Evita \`unwrap()\` en código real: si falla, el programa se detiene. En un contrato Soroban, un panic revierte toda la transacción, y los errores tipados (que verás el día 16) le dicen al usuario qué salió mal.`,
    retos: {
      pena: {
        descripcion: "Copia tu `Billetera` del día 4 a `rust/dia-05` y cambia `retirar` para que devuelva `Result<u64, ErrorBilletera>` con el saldo restante.",
        codigo: `#[derive(Debug, PartialEq)]
pub enum ErrorBilletera {
    MontoCero,
    SaldoInsuficiente,
}

impl Billetera {
    pub fn retirar(&mut self, monto: u64) -> Result<u64, ErrorBilletera> {
        // TODO: MontoCero si monto == 0, SaldoInsuficiente si no alcanza
        todo!()
    }
}

#[test]
fn errores_claros() {
    let mut b = Billetera::nueva("Ana");
    b.depositar(50);
    assert_eq!(b.retirar(0), Err(ErrorBilletera::MontoCero));
    assert_eq!(b.retirar(80), Err(ErrorBilletera::SaldoInsuficiente));
    assert_eq!(b.retirar(20), Ok(30));
}`,
      },
      builder: {
        descripcion: "Implementa `buscar<'a>(billeteras: &'a [Billetera], duenio: &str) -> Option<&'a Billetera>` y `transferir(origen: &mut Billetera, destino: &mut Billetera, monto: u64) -> Result<(), ErrorBilletera>` usando `?`. Si el retiro falla, el destino no debe cambiar.",
      },
      legendaria: {
        descripcion: "Escribe `parsear_xlm(texto: &str) -> Result<i128, ErrorParseo>` que convierta textos como \"12.5\" o \"0.0000001\" a stroops (7 decimales) sin usar f64. Rechaza más de 7 decimales, negativos y texto vacío, con un test por caso.",
      },
    },
    pistas: [
      "`if monto == 0 { return Err(ErrorBilletera::MontoCero); }` corta la función temprano.",
      "`.iter().find(|b| b.duenio == duenio)` ya devuelve un `Option`.",
      "Para parsear decimales, separa con `split_once('.')` y rellena la parte decimal con ceros hasta 7 dígitos.",
    ],
    criterioExito: "Ningún `unwrap()` en el código de producción y los tests cubren el camino feliz y cada error.",
    entrega: "Commit en `rust/dia-05/`.",
    recursos: [
      { titulo: "El libro de Rust · Option", url: `${RUST_ES}/ch06-01-defining-an-enum.html` },
      { titulo: "El libro de Rust · Result y el operador ?", url: `${RUST_ES}/ch09-02-recoverable-errors-with-result.html` },
    ],
  },
  7: {
    titulo: "Traits y genéricos",
    dificultad: "Media",
    concepto: `Un trait describe un comportamiento compartido: \`trait Activo { fn codigo(&self) -> String; fn decimales(&self) -> u32; }\`. Cada tipo que lo implementa promete tener esos métodos. Se parece a una interfaz.

Los genéricos te permiten escribir una función una sola vez para muchos tipos: \`fn formatear<T: Activo>(activo: &T, monto: i128) -> String\` funciona con cualquier tipo que implemente \`Activo\`. Rust genera código específico para cada uno, sin costo en tiempo de ejecución.

Los traits también pueden tener métodos con implementación por defecto, y puedes derivar traits estándar con \`#[derive(Debug, Clone, PartialEq)]\`.

¿Por qué importa en Stellar? Los tokens siguen la interfaz SEP-41, y en Soroban existe \`soroban_sdk::token::TokenInterface\`, un trait que describe exactamente qué funciones debe tener un token. La próxima semana empiezas con contratos.`,
    retos: {
      pena: {
        descripcion: "Implementa el trait `Activo` para `Xlm` (código \"XLM\", 7 decimales) y `Usdc` (código \"USDC\", 7 decimales).",
        codigo: `pub trait Activo {
    fn codigo(&self) -> String;
    fn decimales(&self) -> u32;
}

pub struct Xlm;
pub struct Usdc;

// TODO: impl Activo for Xlm { ... }
// TODO: impl Activo for Usdc { ... }

#[test]
fn activos() {
    assert_eq!(Xlm.codigo(), "XLM");
    assert_eq!(Usdc.decimales(), 7);
}`,
      },
      builder: {
        descripcion: "Escribe `formatear<T: Activo>(activo: &T, monto: i128) -> String` que muestre `125000000` como \"12.5000000 XLM\", y una función genérica `mayor<T: PartialOrd + Copy>(items: &[T]) -> Option<T>`.",
      },
      legendaria: {
        descripcion: "Agrega al trait un método por defecto `fn nombre(&self) -> String { self.codigo() }`, sobrescríbelo en un tipo, y construye un portafolio `Vec<(Box<dyn Activo>, i128)>` que imprima cada línea formateada. Explica en el README la diferencia entre `impl Trait`/genéricos y `dyn Trait`.",
      },
    },
    pistas: [
      "`10_i128.pow(activo.decimales())` te da el divisor para separar entero y decimales.",
      "`format!(\"{:0>7}\", resto)` rellena con ceros a la izquierda.",
      "Si el compilador pide `Sized` o `dyn`, revisa si estás usando el trait como tipo concreto o como objeto.",
    ],
    criterioExito: "Tests en verde para ambos activos y para `formatear`, con al menos un caso de monto 0.",
    entrega: "Commit en `rust/dia-07/`. Cierra la semana 1 con un README corto en `rust/` sobre lo que aprendiste.",
    recursos: [
      { titulo: "El libro de Rust · Traits", url: `${RUST_ES}/ch10-02-traits.html` },
      { titulo: "El libro de Rust · Genéricos", url: `${RUST_ES}/ch10-01-syntax.html` },
      { titulo: "SEP-41: interfaz de tokens", url: "https://github.com/stellar/stellar-protocol/blob/master/ecosystem/sep-0041.md" },
    ],
  },

  // ───────────────────── Semana 2 · Tu primer contrato (Libro de visitas) ─────────────────────
  8: {
    titulo: "Anatomía de un contrato",
    dificultad: "Media",
    concepto: `Un smart contract de Stellar (Soroban) es una librería Rust compilada a WebAssembly (Wasm) que se ejecuta en la red. Necesitas el Stellar CLI y el target de Wasm: \`rustup target add wasm32v1-none\`.

\`stellar contract init contratos --name libro\` crea un workspace de Cargo con tu primer contrato en \`contratos/contracts/libro\`. Mira \`src/lib.rs\`:

• \`#![no_std]\`: no hay librería estándar; usas los tipos de \`soroban_sdk\` (\`String\`, \`Vec\`, \`Map\`, \`Address\`).
• \`#[contract]\` marca el struct del contrato y \`#[contractimpl]\` expone sus funciones públicas.
• \`env: Env\` es tu acceso a la red: almacenamiento, eventos, ledger, autorización.

Compila con \`stellar contract build\` (no con \`cargo build\`: el CLI aplica los ajustes que la red espera). El .wasm queda en \`target/wasm32v1-none/release/\`. Los tests corren normal con \`cargo test\`, en un entorno simulado.

Esta semana construirás un Libro de visitas: cualquiera podrá firmar con un mensaje.`,
    retos: {
      pena: {
        descripcion: "Instala el CLI y el target, crea el workspace en `contratos/` con un contrato `libro`, compílalo y corre sus tests. Cambia el saludo para que responda en español y ajusta el test.",
        codigo: `// contratos/contracts/libro/src/lib.rs
#![no_std]
use soroban_sdk::{contract, contractimpl, vec, Env, String, Vec};

#[contract]
pub struct Libro;

#[contractimpl]
impl Libro {
    pub fn hola(env: Env, nombre: String) -> Vec<String> {
        vec![&env, String::from_str(&env, "Hola"), nombre]
    }
}

mod test;`,
      },
      builder: {
        descripcion: "Ejecuta `stellar contract info interface --wasm target/wasm32v1-none/release/libro.wasm` y explica en `contratos/README.md` qué ves: funciones, tipos de argumentos y retorno. Anota el tamaño del .wasm.",
      },
      legendaria: {
        descripcion: "Explica en el README por qué los contratos son `no_std`, qué hace cada atributo del `Cargo.toml` (`crate-type`, el perfil `release`) y por qué `overflow-checks = true` importa en un contrato que maneja dinero.",
      },
    },
    pistas: [
      "Si `stellar` no se encuentra, sigue la guía de instalación del CLI y abre una terminal nueva.",
      "Un `String` de Soroban se crea con `String::from_str(&env, \"texto\")`: necesita el `env`.",
      "El test generado usa `env.register(Contrato, ())` y un `Client`: así se llama al contrato en pruebas.",
    ],
    criterioExito: "`stellar contract build` genera `libro.wasm` y `cargo test` pasa en verde con tu saludo en español.",
    entrega: "Commit del workspace `contratos/` (sin la carpeta `target/`, que ya ignora el `.gitignore`).",
    recursos: [
      { titulo: "Stellar · Configura tu entorno", url: `${DOCS}/build/smart-contracts/getting-started/setup` },
      { titulo: "Stellar · Hola mundo", url: `${DOCS}/build/smart-contracts/getting-started/hello-world` },
      { titulo: "Guía para agentes y devs: skills.stellar.org", url: "https://skills.stellar.org" },
    ],
  },
  9: {
    titulo: "Tu primera función pública",
    dificultad: "Media",
    concepto: `Cada \`pub fn\` dentro de \`#[contractimpl]\` es una función que cualquiera puede invocar en la red. Sus argumentos y su retorno deben ser tipos que Soroban sabe serializar: enteros (\`u32\`, \`i128\`…), \`bool\`, \`String\`, \`Symbol\`, \`Address\`, \`Vec\`, \`Map\` y tus propios tipos marcados con \`#[contracttype]\`.

\`Symbol\` es un texto corto y barato (hasta 32 caracteres, solo letras, números y _). \`symbol_short!("v1")\` crea uno de hasta 9 caracteres sin costo. \`String\` es para textos libres como un mensaje.

El primer parámetro puede ser \`env: Env\` si la función lo necesita. Si no lo usa, puedes omitirlo.

Una función que solo lee y no cambia estado se puede "simular" gratis desde el CLI o una dApp: no necesita firma ni paga comisión.`,
    retos: {
      pena: {
        descripcion: "Agrega al `Libro` dos funciones: `version()` que devuelva `symbol_short!(\"v1\")` y `contar_letras(texto: String) -> u32`. Pruébalas con el cliente en `test.rs`.",
        codigo: `pub fn version() -> Symbol {
    symbol_short!("v1")
}

pub fn contar_letras(texto: String) -> u32 {
    // TODO: los String de Soroban tienen .len()
    todo!()
}

// test.rs
#[test]
fn funciones_publicas() {
    let env = Env::default();
    let id = env.register(Libro, ());
    let client = LibroClient::new(&env, &id);
    assert_eq!(client.version(), symbol_short!("v1"));
    assert_eq!(client.contar_letras(&String::from_str(&env, "hola")), 4);
}`,
      },
      builder: {
        descripcion: "Agrega `es_mensaje_valido(texto: String) -> bool` que acepte mensajes de 1 a 140 caracteres (bytes). Prueba el límite exacto: 0, 1, 140 y 141.",
      },
      legendaria: {
        descripcion: "Define `#[contracttype] pub struct Firma { pub autor: Address, pub mensaje: String }` y una función `previsualizar(autor: Address, mensaje: String) -> Firma`. En el test usa `Address::generate(&env)` y compara el struct completo.",
      },
    },
    pistas: [
      "Importa lo que uses: `use soroban_sdk::{symbol_short, Symbol, String, ...};`.",
      "El cliente de test recibe referencias: `client.contar_letras(&texto)`.",
      "`Address::generate` viene de `soroban_sdk::testutils::Address as _`.",
    ],
    criterioExito: "Las nuevas funciones aparecen en `stellar contract info interface` y sus tests pasan.",
    entrega: "Commit en `contratos/contracts/libro/`.",
    recursos: [
      { titulo: "Stellar · Tipos de datos de contratos", url: `${DOCS}/learn/fundamentals/contract-development/types` },
      { titulo: "soroban-sdk en docs.rs", url: "https://docs.rs/soroban-sdk" },
    ],
  },
  10: {
    titulo: "Guardar estado",
    dificultad: "Media",
    concepto: `Hasta ahora el contrato olvida todo al terminar. Para recordar, usas \`env.storage()\`, que tiene tres tipos:

• \`instance()\`: pocos datos ligados al contrato (configuración, contadores). Viven y expiran junto con el contrato.
• \`persistent()\`: datos por usuario o por elemento, que deben durar (saldos, firmas).
• \`temporary()\`: datos baratos que pueden desaparecer (cachés, nonces).

Las claves suelen ser un enum \`#[contracttype] enum DataKey { Total, Firma(u32) }\`. Lees con \`.get(&clave)\`, que devuelve \`Option\`, y escribes con \`.set(&clave, &valor)\`.

En Stellar el almacenamiento tiene "renta": cada entrada tiene un TTL (tiempo de vida en ledgers). Si nadie lo extiende, la entrada se archiva y hay que restaurarla. Por eso al escribir datos importantes se llama a \`extend_ttl(umbral, extender_a)\`.

Hoy el Libro empieza a guardar firmas de verdad.`,
    retos: {
      pena: {
        descripcion: "Implementa `firmar(autor, mensaje) -> u32` que guarde la firma con un id incremental y `leer(id) -> Option<Firma>`. Agrega `total() -> u32`.",
        codigo: `#[contracttype]
pub enum DataKey {
    Total,
    Firma(u32),
}

pub fn firmar(env: Env, autor: Address, mensaje: String) -> u32 {
    let id: u32 = env.storage().instance().get(&DataKey::Total).unwrap_or(0);
    // TODO: guarda Firma { autor, mensaje } en persistent() con DataKey::Firma(id)
    // TODO: guarda id + 1 como nuevo total en instance()
    id
}

pub fn leer(env: Env, id: u32) -> Option<Firma> {
    todo!()
}`,
      },
      builder: {
        descripcion: "Rechaza mensajes inválidos usando tu `es_mensaje_valido` (por ahora con `panic!`) y agrega `ultimas(n: u32) -> Vec<Firma>` que devuelva las n firmas más recientes.",
      },
      legendaria: {
        descripcion: "Extiende el TTL de la instancia y de cada firma al escribir. Explica en el README qué umbral y duración elegiste (1 día ≈ 17 280 ledgers de 5 s), cuánto cuesta en renta y qué pasaría con una firma archivada.",
      },
    },
    pistas: [
      "Recuerda clonar el `autor` si lo usas después de moverlo al struct: `autor.clone()`.",
      "`Vec::new(&env)` crea un vector vacío de Soroban; agrega con `push_back`.",
      "Recorre los ids hacia atrás con `(inicio..total).rev()` para `ultimas`.",
    ],
    criterioExito: "Tests que firmen varias veces y lean cada firma por id, y que `leer` de un id inexistente devuelva None.",
    entrega: "Commit en `contratos/contracts/libro/`.",
    recursos: [
      { titulo: "Stellar · Guardar datos", url: `${DOCS}/build/smart-contracts/getting-started/storing-data` },
      { titulo: "Stellar · Archivo de estado y TTL", url: `${DOCS}/learn/fundamentals/contract-development/storage/state-archival` },
    ],
  },
  11: {
    titulo: "Tests que pasan en verde",
    dificultad: "Media",
    concepto: `Los tests de Soroban corren en tu máquina con un entorno simulado completo: \`Env::default()\` crea una red falsa, \`env.register(Libro, ())\` despliega tu contrato y \`LibroClient::new(&env, &id)\` te da un cliente con las mismas funciones.

Para funciones que pueden fallar, el cliente genera también \`try_nombre(...)\`, que devuelve un Result en vez de hacer panic: ideal para probar errores.

\`Address::generate(&env)\` crea cuentas de prueba. \`env.ledger().set_timestamp(...)\` cambia la hora de la red, útil para fechas límite. Y cada test guarda un "snapshot" JSON en \`test_snapshots/\` con el estado final, que puedes versionar para detectar cambios.

Un buen set de tests cubre: el camino feliz, cada error, los límites (0, máximo) y el orden de las operaciones. Los tests son tu red de seguridad para la semana 3.`,
    retos: {
      pena: {
        descripcion: "Escribe al menos 4 tests para el Libro: firmar y leer, total después de 3 firmas, leer id inexistente y que dos autores distintos queden guardados correctamente.",
        codigo: `fn setup() -> (Env, LibroClient<'static>) {
    let env = Env::default();
    let id = env.register(Libro, ());
    let client = LibroClient::new(&env, &id);
    (env, client)
}

#[test]
fn total_despues_de_tres_firmas() {
    let (env, client) = setup();
    let ana = Address::generate(&env);
    // TODO: firma 3 veces y verifica client.total()
}`,
      },
      builder: {
        descripcion: "Prueba que un mensaje inválido haga panic con `#[should_panic]`, y versiona la carpeta `test_snapshots/`. Explica en el mensaje del commit qué guarda un snapshot.",
      },
      legendaria: {
        descripcion: "Mide el costo: llama `env.cost_estimate().budget().print()` después de firmar 50 veces y anota en el README CPU y memoria. ¿Crece el costo de `firmar` con la cantidad de firmas? ¿Y el de `ultimas`?",
      },
    },
    pistas: [
      "Una función `setup()` evita repetir el mismo arranque en cada test.",
      "`cargo test -- --nocapture` muestra lo que imprimes en los tests.",
      "Si un test falla por un snapshot viejo, bórralo y vuelve a correr: se regenera.",
    ],
    criterioExito: "`cargo test` pasa con al menos 4 tests significativos del Libro (no solo del saludo).",
    entrega: "Commit con los tests y la carpeta `test_snapshots/`.",
    recursos: [
      { titulo: "Stellar · Testing de contratos", url: `${DOCS}/build/guides/testing` },
      { titulo: "El libro de Rust · Organizar tests", url: `${RUST_ES}/ch11-03-test-organization.html` },
    ],
  },
  12: {
    titulo: "Eventos del contrato",
    dificultad: "Media",
    concepto: `Los eventos son avisos que tu contrato publica en la red: "alguien firmó". No se guardan en el almacenamiento del contrato, así que son baratos, y las dApps e indexadores los escuchan para actualizar la interfaz o armar historiales.

Se definen como structs con \`#[contractevent]\`. Los campos marcados \`#[topic]\` son los "temas" por los que se puede filtrar; el resto es el contenido:

\`#[contractevent] pub struct FirmaNueva { #[topic] pub autor: Address, pub id: u32 }\`

y se publican con \`FirmaNueva { autor, id }.publish(&env);\`.

En los tests, \`env.events().all()\` te devuelve los eventos emitidos para que verifiques que se publicaron. Desde una dApp, el RPC de Stellar los entrega con \`getEvents\` filtrando por contrato y temas (el RPC guarda unos 7 días).

Regla práctica: cada cambio de estado importante debería emitir un evento.`,
    retos: {
      pena: {
        descripcion: "Emite `FirmaNueva` cada vez que alguien firma y verifica en un test que se publicó un evento.",
        codigo: `#[contractevent]
#[derive(Clone, Debug, PartialEq)]
pub struct FirmaNueva {
    #[topic]
    pub autor: Address,
    pub id: u32,
}

// dentro de firmar(), después de guardar:
// FirmaNueva { autor: autor.clone(), id }.publish(&env);

#[test]
fn emite_evento() {
    let (env, client) = setup();
    client.firmar(&Address::generate(&env), &String::from_str(&env, "hola"));
    assert_eq!(env.events().all().events().len(), 1);
}`,
      },
      builder: {
        descripcion: "Incluye en el evento la longitud del mensaje y verifica en el test el contenido completo del evento (no solo la cantidad).",
      },
      legendaria: {
        descripcion: "Diseña los temas pensando en una dApp: ¿cómo filtrarías \"todas las firmas de Ana\"? Documenta en el README el esquema de eventos y por qué guardar el mensaje completo en el evento (o no) cambia el costo.",
      },
    },
    pistas: [
      "Importa `contractevent` desde `soroban_sdk` y `Events` desde `soroban_sdk::testutils`.",
      "Publica el evento al final, cuando todo lo anterior salió bien.",
      "El nombre del struct se convierte en el primer tema del evento.",
    ],
    criterioExito: "Cada firma emite exactamente un evento y hay un test que lo comprueba.",
    entrega: "Commit en `contratos/contracts/libro/`.",
    recursos: [
      { titulo: "Stellar · Ejemplo de eventos", url: `${DOCS}/build/smart-contracts/example-contracts/events` },
    ],
  },
  14: {
    titulo: "Despliegue en testnet",
    dificultad: "Media",
    concepto: `Testnet es la red de pruebas de Stellar: funciona igual que mainnet, pero el XLM no tiene valor y se reparte gratis con Friendbot.

Pasos:
1. Crea una identidad con fondos: \`stellar keys generate yo --network testnet --fund\`.
2. Compila: \`stellar contract build\`.
3. Despliega: \`stellar contract deploy --wasm target/wasm32v1-none/release/libro.wasm --source-account yo --network testnet --alias libro\`. Te devuelve el ID del contrato (empieza con C).
4. Invoca: \`stellar contract invoke --id libro --source-account yo --network testnet -- firmar --autor yo --mensaje "Hola desde testnet"\`.

Las funciones de solo lectura se pueden simular sin enviar transacción con \`--send=no\`. Todo queda público: busca tu contrato en stellar.expert o en el Stellar Lab.

Nunca subas tus claves secretas al repo. El CLI las guarda fuera del proyecto.`,
    retos: {
      pena: {
        descripcion: "Despliega tu Libro en testnet, firma al menos una vez desde el CLI y lee la firma con `leer`. Anota el ID del contrato en el README.",
        codigo: `stellar keys generate yo --network testnet --fund
stellar contract build
stellar contract deploy \\
  --wasm target/wasm32v1-none/release/libro.wasm \\
  --source-account yo --network testnet --alias libro
stellar contract invoke --id libro --source-account yo --network testnet \\
  -- firmar --autor yo --mensaje "Hola desde testnet"
stellar contract invoke --id libro --source-account yo --network testnet --send=no \\
  -- leer --id 0`,
      },
      builder: {
        descripcion: "Crea una segunda identidad, firma con ella y pásale tu ID a alguien de la comunidad para que firme tu Libro. Enlaza en el README las transacciones en stellar.expert.",
      },
      legendaria: {
        descripcion: "Escucha tus eventos con `stellar events --network testnet --id <ID> --start-ledger <n>` y documenta cómo obtener el ledger de inicio. Agrega un script `scripts/deploy.sh` (o .ps1) que compile y despliegue en un paso.",
      },
    },
    pistas: [
      "Si el deploy falla por fondos, vuelve a fondear: `stellar keys fund yo --network testnet`.",
      "En el CLI, las direcciones pueden ser el nombre de una identidad (`yo`) o una G… completa.",
      "Testnet se reinicia de vez en cuando: guarda tus comandos para volver a desplegar.",
    ],
    criterioExito: "El README tiene el ID de tu contrato en testnet y al menos un enlace a una transacción de firma exitosa.",
    entrega: "Commit con el README actualizado (ID del contrato y enlaces). Nunca subas claves secretas.",
    recursos: [
      { titulo: "Stellar · Despliegue en testnet", url: `${DOCS}/build/smart-contracts/getting-started/deploy-to-testnet` },
      { titulo: "Stellar Lab", url: "https://lab.stellar.org" },
      { titulo: "Stellar Expert (testnet)", url: "https://stellar.expert/explorer/testnet" },
    ],
  },

  // ───────────────────── Semana 3 · Contratos de verdad (La Chanchita) ─────────────────────
  15: {
    titulo: "Autorización de usuarios",
    dificultad: "Media",
    concepto: `Hasta ahora cualquiera podía firmar el Libro a nombre de cualquier otra persona. En un contrato real eso es inaceptable. Soroban lo resuelve con \`direccion.require_auth()\`: la transacción solo sigue si esa dirección la autorizó (con su firma o, si es otro contrato, porque él mismo hizo la llamada).

Esta semana construyes La Chanchita: una colecta entre amigos. Un admin la crea con una meta y los miembros aportan. Hoy los aportes son solo números; el día 18 moverán tokens reales.

El constructor \`__constructor(env, admin, meta)\` se ejecuta una sola vez, al desplegar: es el lugar para guardar la configuración inicial sin riesgo de que alguien la reinicie después.

En tests, \`env.mock_all_auths()\` aprueba todas las autorizaciones, y \`env.auths()\` te deja verificar quién autorizó la última llamada.`,
    retos: {
      pena: {
        descripcion: "Agrega el contrato `chanchita` al workspace (`stellar contract init contratos --name chanchita`). Implementa el constructor, `aportar(miembro, monto)` con `require_auth`, `aporte_de(miembro)` y `total()`.",
        codigo: `#[contracttype]
pub enum DataKey {
    Admin,
    Meta,
    Total,
    Aporte(Address),
}

#[contractimpl]
impl Chanchita {
    pub fn __constructor(env: Env, admin: Address, meta: i128) {
        env.storage().instance().set(&DataKey::Admin, &admin);
        env.storage().instance().set(&DataKey::Meta, &meta);
    }

    pub fn aportar(env: Env, miembro: Address, monto: i128) -> i128 {
        miembro.require_auth();
        // TODO: suma el monto al aporte del miembro y al total; devuelve el total
        todo!()
    }
}

// En tests: env.register(Chanchita, (admin.clone(), 1_000_i128))`,
      },
      builder: {
        descripcion: "Agrega `cerrar()` que solo el admin pueda llamar, y un test que verifique con `env.auths()` que fue el admin quien autorizó.",
      },
      legendaria: {
        descripcion: "Escribe un test SIN `mock_all_auths` que demuestre que aportar a nombre de otra persona falla. Luego vuelve a tu Libro del día 10 y agrega `autor.require_auth()` en `firmar`: explica en el README qué ataque evitaste.",
      },
    },
    pistas: [
      "`require_auth()` va al inicio de la función, antes de tocar el estado.",
      "`env.auths()` refleja solo la última invocación: revísalo justo después de la llamada.",
      "Con `mock_all_auths` todo pasa; sin él, la llamada no autorizada falla con un error de Auth.",
    ],
    criterioExito: "Tests en verde que prueban que solo el propio miembro puede aportar y solo el admin puede cerrar.",
    entrega: "Commit en `contratos/contracts/chanchita/`.",
    recursos: [
      { titulo: "Stellar · Autorización", url: `${DOCS}/learn/fundamentals/contract-development/authorization` },
      { titulo: "Stellar · Ejemplo de auth", url: `${DOCS}/build/smart-contracts/example-contracts/auth` },
    ],
  },
  16: {
    titulo: "Manejo de errores",
    dificultad: "Media",
    concepto: `Un \`panic!\` revierte la transacción, pero quien llamó solo ve un error genérico. Con errores tipados le dices exactamente qué pasó.

Se definen con \`#[contracterror]\`:

\`#[contracterror] #[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)] #[repr(u32)] pub enum Error { MontoInvalido = 1, Cerrada = 2 }\`

y tus funciones devuelven \`Result<T, Error>\`. El número es el código que verá la dApp o el CLI (\`Error(Contract, #1)\`): nunca lo cambies una vez publicado.

Si estás dentro de una función que no devuelve Result, puedes usar \`panic_with_error!(&env, Error::Cerrada)\`.

En tests, \`client.try_aportar(...)\` devuelve \`Err(Ok(Error::MontoInvalido))\` cuando el contrato devolvió ese error. El doble Result distingue "tu error" de un fallo del host.`,
    retos: {
      pena: {
        descripcion: "Define el enum `Error` de La Chanchita y cambia `aportar` para devolver `Result<i128, Error>`: `MontoInvalido` si monto <= 0 y `Cerrada` si la chanchita ya se cerró.",
        codigo: `#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)]
#[repr(u32)]
pub enum Error {
    MontoInvalido = 1,
    Cerrada = 2,
}

#[test]
fn rechaza_montos_invalidos() {
    let (env, client, _admin) = setup();
    let ana = Address::generate(&env);
    assert_eq!(client.try_aportar(&ana, &0), Err(Ok(Error::MontoInvalido)));
}`,
      },
      builder: {
        descripcion: "Agrega `NoInicializada` y `YaCerrada` donde tenga sentido, y escribe un test por cada error. Ningún `unwrap()` debe quedar en funciones públicas.",
      },
      legendaria: {
        descripcion: "Despliega la nueva versión en testnet, provoca cada error desde el CLI y arma en el README una tabla código → significado → mensaje amigable para la dApp de la semana 4.",
      },
    },
    pistas: [
      "Con `?` puedes propagar errores entre tus funciones internas que devuelvan `Result<_, Error>`.",
      "Pon cada validación al inicio, antes de modificar el almacenamiento.",
      "Si un test compara errores, el enum necesita `PartialEq` y `Debug`.",
    ],
    criterioExito: "Cada error tiene un test con `try_` que lo provoca y ninguna función pública usa unwrap.",
    entrega: "Commit en `contratos/contracts/chanchita/`.",
    recursos: [
      { titulo: "Stellar · Ejemplo de errores", url: `${DOCS}/build/smart-contracts/example-contracts/errors` },
    ],
  },
  17: {
    titulo: "Un token sencillo",
    dificultad: "Difícil",
    concepto: `Un token en Soroban es un contrato que lleva saldos: un mapa de dirección → cantidad, con funciones para emitir (mint), consultar y transferir.

La forma estándar está definida por SEP-41 (\`balance\`, \`transfer\`, \`approve\`, \`decimals\`, \`name\`, \`symbol\`…). Los activos clásicos de Stellar, como XLM o USDC, ya tienen un contrato SEP-41 oficial: el Stellar Asset Contract (SAC).

Hoy escribes tu propio token mínimo, "Ficha", para entender qué pasa por dentro:
• \`mint(to, monto)\`: solo el admin.
• \`balance(id)\`: lectura.
• \`transfer(from, to, monto)\`: \`from.require_auth()\`, saldo suficiente y montos positivos.

Los montos son \`i128\` con 7 decimales, igual que XLM. Cuidado con los desbordes: usa \`checked_add\` y \`checked_sub\`.`,
    retos: {
      pena: {
        descripcion: "Crea el contrato `ficha` con constructor (admin), `mint`, `balance` y `transfer`, con errores tipados para saldo insuficiente y monto inválido.",
        codigo: `#[contracttype]
pub enum DataKey {
    Admin,
    Saldo(Address),
}

pub fn transfer(env: Env, from: Address, to: Address, monto: i128) -> Result<(), Error> {
    from.require_auth();
    if monto <= 0 { return Err(Error::MontoInvalido); }
    let saldo_from = Self::balance(env.clone(), from.clone());
    // TODO: valida saldo, resta a from y suma a to con checked_sub / checked_add
    todo!()
}`,
      },
      builder: {
        descripcion: "Agrega `decimals() -> u32` (7), `name()` y `symbol()`, emite un evento en cada `mint` y `transfer`, y prueba que una transferencia a uno mismo no cambie el saldo.",
      },
      legendaria: {
        descripcion: "Implementa el trait `soroban_sdk::token::TokenInterface` completo (incluyendo `approve`, `allowance`, `transfer_from`, `burn`) o documenta qué te falta y por qué en producción usarías un SAC o una librería auditada.",
      },
    },
    pistas: [
      "El saldo inexistente es 0: `get(&DataKey::Saldo(id)).unwrap_or(0)`.",
      "Primero valida todo, después escribe los dos saldos.",
      "Guarda los saldos en `persistent()` y extiende su TTL al modificarlos.",
    ],
    criterioExito: "Tests que prueban mint, transferencia exitosa, saldo insuficiente y que solo el admin pueda emitir.",
    entrega: "Commit en `contratos/contracts/ficha/`.",
    recursos: [
      { titulo: "SEP-41: interfaz de tokens", url: "https://github.com/stellar/stellar-protocol/blob/master/ecosystem/sep-0041.md" },
      { titulo: "Stellar · Ejemplo de token", url: `${DOCS}/build/smart-contracts/example-contracts/tokens` },
      { titulo: "Stellar Asset Contract (SAC)", url: `${DOCS}/tokens/stellar-asset-contract` },
    ],
  },
  18: {
    titulo: "Llamadas entre contratos",
    dificultad: "Difícil",
    concepto: `Un contrato puede llamar a otro como si fuera una librería. Para tokens SEP-41, el SDK ya trae el cliente: \`token::Client::new(&env, &direccion_token)\`.

Hoy La Chanchita deja de llevar números y empieza a mover tokens reales. Al aportar, el miembro transfiere sus tokens al contrato:

\`token::Client::new(&env, &token).transfer(&miembro, &env.current_contract_address(), &monto);\`

Como el miembro ya hizo \`require_auth()\`, esa autorización cubre la transferencia que el contrato hace a su nombre dentro de la misma llamada.

En tests no necesitas desplegar XLM: \`env.register_stellar_asset_contract_v2(admin)\` crea un SAC de prueba, y con \`token::StellarAssetClient\` le das saldo a tus usuarios (\`mint\`). En testnet, el ID del contrato de XLM se obtiene con \`stellar contract id asset --asset native --network testnet\`.`,
    retos: {
      pena: {
        descripcion: "Guarda la dirección del token en el constructor y haz que `aportar` transfiera los tokens del miembro al contrato. Prueba con un SAC de test que el saldo del contrato suba.",
        codigo: `pub fn __constructor(env: Env, admin: Address, token: Address, meta: i128) { /* ... */ }

pub fn aportar(env: Env, miembro: Address, monto: i128) -> Result<i128, Error> {
    miembro.require_auth();
    // validaciones...
    let token: Address = env.storage().instance().get(&DataKey::Token).unwrap();
    token::Client::new(&env, &token)
        .transfer(&miembro, &env.current_contract_address(), &monto);
    // actualiza aportes y total...
    todo!()
}

// test
let sac = env.register_stellar_asset_contract_v2(admin.clone());
token::StellarAssetClient::new(&env, &sac.address()).mint(&ana, &1_000);
let id = env.register(Chanchita, (admin.clone(), sac.address(), 500_i128));`,
      },
      builder: {
        descripcion: "Agrega `retirar(beneficiario)`: solo el admin, solo si se alcanzó la meta, y transfiere todo el saldo del contrato al beneficiario. Prueba los saldos finales de todos.",
      },
      legendaria: {
        descripcion: "Haz que La Chanchita funcione con tu token Ficha del día 17: impórtalo con `contractimport!(file = \"...ficha.wasm\")`, regístralo en el test y demuestra que el mismo contrato sirve con cualquier token SEP-41.",
      },
    },
    pistas: [
      "`env.current_contract_address()` es la dirección del propio contrato.",
      "Para consultar el saldo del contrato: `token::Client::new(&env, &token).balance(&env.current_contract_address())`.",
      "Compila `ficha` con `stellar contract build` antes de usar `contractimport!`.",
    ],
    criterioExito: "Un test de punta a punta: miembros con saldo aportan, el contrato recibe los tokens y los saldos cuadran.",
    entrega: "Commit en `contratos/contracts/chanchita/`.",
    recursos: [
      { titulo: "Stellar · Llamadas entre contratos", url: `${DOCS}/build/smart-contracts/example-contracts/cross-contract-call` },
      { titulo: "Stellar Asset Contract (SAC)", url: `${DOCS}/tokens/stellar-asset-contract` },
    ],
  },
  19: {
    titulo: "Límites y validaciones",
    dificultad: "Difícil",
    concepto: `Un contrato que maneja dinero tiene que pensar en todo lo que puede salir mal: montos negativos, desbordes, fechas, llamadas repetidas, estados inválidos.

La red te da la hora con \`env.ledger().timestamp()\` (segundos Unix). Con eso implementas una fecha límite: después de ella ya no se aceptan aportes. En tests la controlas con \`env.ledger().set_timestamp(...)\` (trait \`testutils::Ledger\`).

Lista de validaciones para La Chanchita:
• monto > 0 y suma con \`checked_add\`;
• no aportar después de la fecha límite ni con la chanchita cerrada;
• retirar solo una vez;
• reembolsar solo si venció el plazo sin llegar a la meta;
• constructor con meta > 0 y fecha límite en el futuro.

Valida primero, escribe estado después, y haz las transferencias al final.`,
    retos: {
      pena: {
        descripcion: "Agrega `fecha_limite: u64` al constructor y rechaza aportes después de esa fecha con `Error::Vencida`. Prueba antes y después moviendo el reloj.",
        codigo: `use soroban_sdk::testutils::Ledger;

#[test]
fn no_acepta_aportes_vencidos() {
    let (env, client, ana) = setup(); // fecha_limite = 500
    env.ledger().set_timestamp(100);
    assert!(client.try_aportar(&ana, &10).is_ok());
    env.ledger().set_timestamp(600);
    assert_eq!(client.try_aportar(&ana, &10), Err(Ok(Error::Vencida)));
}`,
      },
      builder: {
        descripcion: "Implementa `reembolsar(miembro)`: solo si venció el plazo y no se alcanzó la meta; devuelve su aporte y lo deja en 0 para que no pueda cobrar dos veces.",
      },
      legendaria: {
        descripcion: "Valida los parámetros del constructor, agrega un tope de aporte por miembro y escribe un test que intente cada combinación inválida. Documenta el diagrama de estados de La Chanchita (abierta → meta alcanzada / vencida → retirada / reembolsada).",
      },
    },
    pistas: [
      "Pon a 0 el aporte ANTES de transferir el reembolso.",
      "Guarda un flag `Retirada` en instance() para impedir el doble retiro.",
      "`checked_add(...).ok_or(Error::Desborde)?` convierte el None en tu error.",
    ],
    criterioExito: "Tests para fecha límite, doble retiro y reembolso; todas las validaciones devuelven errores tipados.",
    entrega: "Commit en `contratos/contracts/chanchita/`.",
    recursos: [
      { titulo: "Stellar · Ejemplo de timelock", url: `${DOCS}/build/smart-contracts/example-contracts/timelock` },
      { titulo: "Guía de seguridad de contratos", url: "https://skills.stellar.org/skills/smart-contracts/SKILL.md" },
    ],
  },
  21: {
    titulo: "Auditoría de tu código",
    dificultad: "Difícil",
    concepto: `Antes de que tu dApp toque usuarios, revisa el contrato como si fueras un atacante. Una auditoría casera no reemplaza a una profesional, pero atrapa la mayoría de errores.

Checklist para Soroban:
1. ¿Cada función que cambia estado de un usuario llama a \`require_auth()\` de ESE usuario?
2. ¿Las funciones de admin verifican al admin guardado (no a uno que llega por parámetro)?
3. ¿Toda la aritmética usa \`checked_*\`? ¿\`overflow-checks = true\` en release?
4. ¿Se actualiza el estado antes de transferir? ¿Hay doble retiro o doble reembolso posible?
5. ¿Las entradas persistentes extienden su TTL?
6. ¿Cada error tiene código estable y test?
7. ¿Cada cambio de estado emite un evento?
8. ¿Hay \`unwrap()\` o \`panic!\` que un usuario pueda provocar a propósito?

Soroban ya bloquea la reentrancia entre contratos, pero no te protege de tu propia lógica.`,
    retos: {
      pena: {
        descripcion: "Recorre la checklist contra La Chanchita y escribe `contratos/AUDITORIA.md` con cada punto: ✅, ⚠️ o ❌ y qué vas a hacer al respecto. Corrige al menos un hallazgo.",
      },
      builder: {
        descripcion: "Revisa el contrato de otra persona de la comunidad con la misma checklist y abre un issue respetuoso en su repo con tus hallazgos. Enlaza el issue en tu AUDITORIA.md.",
      },
      legendaria: {
        descripcion: "Escribe tests de ataque: aportar a nombre de otro sin auth, retirar dos veces, reembolsar después de retirar, montos negativos y `i128::MAX`. Corre `cargo clippy` y deja el contrato sin advertencias.",
      },
    },
    pistas: [
      "Busca en tu código todos los `unwrap()` y `expect(`: ¿puede un usuario provocarlos?",
      "Lee las funciones en el orden en que un atacante las llamaría, no en el orden en que las escribiste.",
      "Un hallazgo bien explicado vale más que diez ✅ sin justificar.",
    ],
    criterioExito: "AUDITORIA.md completo con evidencia, y al menos un hallazgo corregido con su test.",
    entrega: "Commit con `contratos/AUDITORIA.md` y las correcciones.",
    recursos: [
      { titulo: "skills.stellar.org · smart contracts", url: "https://skills.stellar.org/skills/smart-contracts/SKILL.md" },
      { titulo: "Stellar · Autorización", url: `${DOCS}/learn/fundamentals/contract-development/authorization` },
    ],
  },

  // ───────────────────── Semana 4 · Tu dApp y graduación ─────────────────────
  22: {
    titulo: "Conecta un frontend",
    dificultad: "Media",
    concepto: `Una dApp es una web normal que habla con la red Stellar. Necesitas dos piezas:

• \`@stellar/stellar-sdk\`: construir transacciones, hablar con el RPC y llamar contratos (requiere Node 22 o más).
• Una wallet para que el usuario firme. Stellar Wallets Kit conecta Freighter (ahora Varial), xBull, LOBSTR, Albedo y otras con una sola API. La versión 2 se instala desde JSR.

Crea el proyecto con \`pnpm create vite dapp --template react-ts\`. Configura la red en un solo archivo (RPC \`https://soroban-testnet.stellar.org\`, passphrase \`Networks.TESTNET\` del SDK) y úsalo en toda la app.

El kit se inicializa una vez y abre un modal: \`StellarWalletsKit.authModal()\` devuelve la dirección (G…) del usuario. Esa dirección es lo único que necesitas para leer datos; para escribir, la wallet firma.`,
    retos: {
      pena: {
        descripcion: "Crea `dapp/` con Vite + React + TypeScript, instala el SDK y Wallets Kit, y muestra un botón \"Conectar wallet\" que, al conectar, muestre la dirección abreviada (GABC…WXYZ).",
        codigo: `pnpm create vite dapp --template react-ts
cd dapp
pnpm add @stellar/stellar-sdk
npx jsr add @creit-tech/stellar-wallets-kit

// src/wallet.ts
import { StellarWalletsKit, Networks } from "@creit-tech/stellar-wallets-kit";
import { defaultModules } from "@creit-tech/stellar-wallets-kit/modules/utils";

StellarWalletsKit.init({ modules: defaultModules(), network: Networks.TESTNET });

export async function conectar() {
  const { address } = await StellarWalletsKit.authModal();
  return address;
}`,
      },
      builder: {
        descripcion: "Muestra el saldo de XLM de la cuenta conectada (Horizon: `new Horizon.Server(\"https://horizon-testnet.stellar.org\").loadAccount(address)`), con un botón para fondearla con Friendbot si no existe.",
      },
      legendaria: {
        descripcion: "Recuerda la wallet entre recargas, agrega \"Desconectar\" y detecta si la wallet está en una red distinta a testnet para avisar al usuario antes de que intente firmar.",
      },
    },
    pistas: [
      "Si usas un framework con SSR, carga el kit solo en el navegador (import dinámico dentro de un efecto).",
      "Una cuenta nueva no existe en la red hasta que recibe XLM: `loadAccount` dará 404.",
      "Si `defaultModules()` rompe tu build por alguna dependencia, importa solo los módulos que uses desde `@creit-tech/stellar-wallets-kit/modules/<wallet>`.",
    ],
    criterioExito: "La dApp corre con `pnpm dev`, conecta una wallet en testnet y muestra su dirección.",
    entrega: "Commit en `dapp/` (sin `node_modules/`).",
    recursos: [
      { titulo: "skills.stellar.org · dApps", url: "https://skills.stellar.org/skills/dapp/SKILL.md" },
      { titulo: "Stellar Wallets Kit", url: "https://stellarwalletskit.dev" },
      { titulo: "Stellar · Frontend de una dApp", url: `${DOCS}/build/apps/dapp-frontend` },
    ],
  },
  23: {
    titulo: "Lee datos del contrato",
    dificultad: "Media",
    concepto: `Leer de un contrato no cuesta nada: la dApp "simula" la llamada contra el RPC y recibe el resultado, sin firmar ni enviar una transacción.

La forma más cómoda es generar un cliente tipado (bindings) a partir de tu contrato desplegado:

\`pnpm dlx --package @stellar/stellar-sdk stellar-js generate --contract-id <ID> --network testnet --output-dir src/contracts/chanchita\`

Ese cliente tiene una función por cada función del contrato. Cada llamada devuelve una \`AssembledTransaction\`: si solo quieres leer, usa su \`.result\`.

Si prefieres no generar código, \`contract.Client.from({ contractId, rpcUrl, networkPassphrase, publicKey })\` descarga la interfaz del contrato en tiempo de ejecución.

El RPC no tiene "streaming": para refrescar, vuelve a consultar cada cierto tiempo o después de cada transacción tuya.`,
    retos: {
      pena: {
        descripcion: "Despliega La Chanchita en testnet (token: XLM nativo), genera los bindings y muestra en la dApp el total recaudado, la meta y una barra de progreso.",
        codigo: `stellar contract id asset --asset native --network testnet   # ID del token XLM
stellar contract deploy --wasm target/wasm32v1-none/release/chanchita.wasm \\
  --source-account yo --network testnet --alias chanchita \\
  -- --admin yo --token <ID_XLM> --meta 1000000000 --fecha_limite <timestamp>

// en la dApp
const tx = await chanchita.total();
console.log(tx.result); // i128 en stroops`,
      },
      builder: {
        descripcion: "Muestra el aporte de la cuenta conectada y refresca los datos cada 10 segundos y al volver a la pestaña. Convierte stroops a XLM con 7 decimales sin usar floats para el cálculo.",
      },
      legendaria: {
        descripcion: "Arma un historial de aportes leyendo los eventos del contrato con `rpc.Server#getEvents` (filtrando por tu ID y tema). Explica en el README por qué el historial solo cubre unos días con el RPC público y qué usarías para más (indexador).",
      },
    },
    pistas: [
      "Los `i128` llegan como `bigint` en JavaScript: usa `BigInt` y no `Number` para los montos.",
      "Si el contrato cambia, vuelve a generar los bindings.",
      "Guarda el ID del contrato en una variable de entorno (`VITE_CHANCHITA_ID`).",
    ],
    criterioExito: "La dApp muestra datos reales de tu contrato en testnet sin pedir firma.",
    entrega: "Commit en `dapp/` con los bindings generados y el README con el ID del contrato.",
    recursos: [
      { titulo: "skills.stellar.org · datos y RPC", url: "https://skills.stellar.org/skills/data/SKILL.md" },
      { titulo: "Stellar · RPC", url: `${DOCS}/data/apis/rpc` },
    ],
  },
  24: {
    titulo: "Firma una transacción",
    dificultad: "Difícil",
    concepto: `Escribir en un contrato requiere una transacción firmada. El flujo con el cliente del contrato es:

1. Llamas la función: \`const tx = await chanchita.aportar({ miembro, monto })\`. Esto simula y calcula comisión y recursos.
2. Revisas \`tx.result\` si quieres mostrar una vista previa.
3. \`await tx.signAndSend()\`: pide la firma a la wallet (\`signTransaction\` de Wallets Kit), envía al RPC y espera la confirmación.

Para que el cliente sepa firmar, créalo con \`publicKey\` (la dirección conectada) y \`signTransaction\` (la función del kit).

Una transacción Soroban contiene exactamente una operación: no mezcles un pago clásico con la llamada al contrato en la misma transacción.

Muestra siempre el hash al terminar, con un enlace a stellar.expert: es la prueba para el usuario.`,
    retos: {
      pena: {
        descripcion: "Agrega un formulario para aportar a La Chanchita: monto en XLM, botón \"Aportar\" que pida la firma y, al confirmar, muestre el hash con enlace al explorador.",
        codigo: `const chanchita = new Client({
  contractId: CHANCHITA_ID,
  networkPassphrase: Networks.TESTNET,
  rpcUrl: "https://soroban-testnet.stellar.org",
  publicKey: address,
  signTransaction: (xdr, opts) => StellarWalletsKit.signTransaction(xdr, opts),
});

const tx = await chanchita.aportar({ miembro: address, monto: xlmAStroops(montoXlm) });
const enviado = await tx.signAndSend();
console.log(enviado.sendTransactionResponse?.hash);`,
      },
      builder: {
        descripcion: "Valida el monto antes de firmar (positivo, máximo 7 decimales, menor que el saldo) y muestra una confirmación con destino y monto antes de abrir la wallet.",
      },
      legendaria: {
        descripcion: "Agrega el botón \"Retirar\" visible solo para el admin y \"Reembolsar\" solo cuando corresponde, leyendo el estado del contrato. Ningún botón debe permitir un envío doble mientras hay una transacción en curso.",
      },
    },
    pistas: [
      "1 XLM = 10 000 000 stroops: reutiliza tu `parsear_xlm` del día 5, ahora en TypeScript.",
      "Si la simulación falla, `signAndSend` ni siquiera pide firma: muestra el error de la simulación.",
      "Desactiva el botón desde que el usuario hace clic hasta que llega la confirmación.",
    ],
    criterioExito: "Puedes aportar desde la dApp con tu wallet y la transacción aparece en stellar.expert.",
    entrega: "Commit en `dapp/` con el flujo de aporte.",
    recursos: [
      { titulo: "skills.stellar.org · dApps", url: "https://skills.stellar.org/skills/dapp/SKILL.md" },
      { titulo: "js-stellar-sdk", url: "https://stellar.github.io/js-stellar-sdk/" },
    ],
  },
  25: {
    titulo: "Nochebuena en la red",
    dificultad: "Media",
    concepto: `¡Feliz Navidad! Hoy La Chanchita sale de tu máquina: la usan personas reales (en testnet).

Organiza una chanchita navideña: despliega una instancia nueva con una meta pequeña y una fecha límite de un par de días, comparte el enlace de tu dApp y pide a tus amigos que aporten. Cada uno necesita una wallet en testnet con XLM de Friendbot.

Para que otros entren sin instalar nada, publica la dApp en un hosting estático (Vercel, Netlify, Cloudflare Pages o GitHub Pages): \`pnpm build\` genera la carpeta \`dist/\`.

Observa qué les cuesta a los demás: ¿entendieron qué es una wallet?, ¿sabían que estaban en testnet?, ¿qué error vieron? Ese feedback es oro para los próximos días.`,
    retos: {
      pena: {
        descripcion: "Despliega una chanchita navideña y consigue que al menos una persona distinta a ti aporte desde tu dApp (en local está bien si lo hacen en tu compu con su wallet).",
      },
      builder: {
        descripcion: "Publica la dApp en un hosting y consigue aportes de 3 personas. Anota en el README el feedback que recibiste.",
      },
      legendaria: {
        descripcion: "Alcanza la meta, retira los fondos a un beneficiario y documenta todo el ciclo (despliegue, aportes, retiro) con enlaces a cada transacción.",
      },
    },
    pistas: [
      "Comparte también el paso a paso para crear una wallet y fondearla con Friendbot.",
      "Las variables `VITE_*` se incrustan al compilar: define el ID del contrato antes de `pnpm build`.",
      "Hoy es día de celebrar: un commit pequeño también cuenta.",
    ],
    criterioExito: "Tu contrato en testnet tiene aportes de al menos una dirección que no es la tuya.",
    entrega: "Commit con el README actualizado (ID de la chanchita navideña, enlaces y feedback).",
    recursos: [
      { titulo: "Freighter / Varial (wallet)", url: "https://www.freighter.app" },
      { titulo: "Stellar Lab · Friendbot", url: "https://lab.stellar.org/account/fund" },
    ],
  },
  26: {
    titulo: "Estados de carga y errores",
    dificultad: "Media",
    concepto: `En blockchain casi nada es instantáneo y muchas cosas pueden fallar. Una dApp buena le dice al usuario qué está pasando en cada momento.

Estados que debes cubrir:
• esperando la firma de la wallet;
• enviada, esperando confirmación (muestra el hash);
• confirmada / fallida.

Errores comunes y qué decir:
• wallet no conectada → botón para conectar;
• el usuario rechazó la firma → "Cancelaste la firma", sin alarma;
• cuenta sin fondos o no existe → enlace a Friendbot;
• red equivocada → "Cambia tu wallet a testnet";
• error del contrato (\`Error(Contract, #2)\`) → tu mensaje de la tabla del día 16;
• transacción vencida → reintentar.

Evita los envíos dobles desactivando el botón mientras hay una transacción en curso.`,
    retos: {
      pena: {
        descripcion: "Implementa en la dApp los estados firmando / enviando / confirmada / fallida con mensajes claros, y desactiva los botones durante el proceso.",
      },
      builder: {
        descripcion: "Traduce los errores del contrato a mensajes amigables usando tu tabla del día 16 y detecta \"usuario rechazó\" para no mostrarlo como error grave.",
      },
      legendaria: {
        descripcion: "Agrega skeletons mientras carga, maneja respuestas `TRY_AGAIN_LATER` del RPC con un reintento y verifica con `getTransaction` antes de dar por fallida una transacción que el RPC marcó como duplicada.",
      },
    },
    pistas: [
      "Un solo `estado` con un tipo unión (`\"idle\" | \"firmando\" | \"enviando\" | \"ok\" | \"error\"`) evita combinaciones imposibles.",
      "Busca `#<número>` en el mensaje de error para identificar el código del contrato.",
      "Prueba rechazar la firma a propósito para ver qué devuelve tu wallet.",
    ],
    criterioExito: "Cada estado y cada error de la lista tiene un mensaje en la interfaz, y no se puede enviar dos veces.",
    entrega: "Commit en `dapp/`.",
    recursos: [
      { titulo: "skills.stellar.org · dApps (checklist de UX)", url: "https://skills.stellar.org/skills/dapp/SKILL.md" },
    ],
  },
  28: {
    titulo: "Pule tu dApp",
    dificultad: "Media",
    concepto: `La diferencia entre un prototipo y un producto está en los detalles. Hoy pules La Chanchita para que se vea y se sienta bien en cualquier pantalla.

Revisa:
• Móvil: ¿se usa bien a 375 px de ancho? ¿los botones miden al menos 44 px?
• Accesibilidad: etiquetas en los campos, contraste suficiente, navegación con teclado, \`aria-live\` para mensajes de estado.
• Estados vacíos: ¿qué ve alguien que llega por primera vez sin wallet?
• Textos: explica en una frase qué es La Chanchita y que funciona en testnet.
• Metadatos: título, descripción, favicon e imagen para compartir (og:image).

Usa Lighthouse en las herramientas de desarrollo del navegador para medir accesibilidad y rendimiento.`,
    retos: {
      pena: {
        descripcion: "Haz que la dApp se use cómodamente en móvil (375 px) y agrega un estado vacío claro para quien llega sin wallet.",
      },
      builder: {
        descripcion: "Llega a 90+ en Accesibilidad en Lighthouse y arregla todo lo que reporte. Agrega favicon y metadatos.",
      },
      legendaria: {
        descripcion: "Crea una imagen og:image para compartir, agrega modo oscuro/claro respetando la preferencia del sistema y publica la versión final.",
      },
    },
    pistas: [
      "Abre las DevTools y activa la vista de dispositivo móvil para probar.",
      "Un `<label>` asociado al input mejora la accesibilidad y el área de clic.",
      "No escondas que es testnet: la honestidad genera confianza.",
    ],
    criterioExito: "Captura de Lighthouse con Accesibilidad ≥ 90 o una lista de lo que mejoraste con antes/después.",
    entrega: "Commit en `dapp/` con capturas en el README.",
    recursos: [
      { titulo: "web.dev · Accesibilidad", url: "https://web.dev/learn/accessibility" },
      { titulo: "Lighthouse", url: "https://developer.chrome.com/docs/lighthouse/overview" },
    ],
  },
  29: {
    titulo: "Documenta tu proyecto",
    dificultad: "Fácil",
    concepto: `Un proyecto sin documentación no existe para los demás. Tu README es la puerta de entrada: alguien que nunca vio tu código debería poder entenderlo y correrlo en 10 minutos.

Un buen README incluye:
• qué es y para qué sirve, en dos líneas;
• captura o GIF;
• cómo correrlo (requisitos, comandos exactos);
• contratos: IDs en testnet, funciones principales y errores;
• arquitectura: qué hay en \`rust/\`, \`contratos/\` y \`dapp/\`;
• qué aprendiste y qué harías después.

En Rust, los comentarios \`///\` sobre funciones son documentación: \`cargo doc --open\` genera un sitio con ellos.`,
    retos: {
      pena: {
        descripcion: "Escribe el README principal del repo con todas las secciones de la lista y enlaces a tus contratos en stellar.expert.",
      },
      builder: {
        descripcion: "Documenta cada función pública de La Chanchita con `///` (qué hace, quién debe autorizar, errores posibles) y genera la doc con `cargo doc`.",
      },
      legendaria: {
        descripcion: "Graba un demo de 2 minutos (pantalla + voz) usando la dApp de punta a punta y agrégalo al README. Incluye un diagrama de la arquitectura.",
      },
    },
    pistas: [
      "Escribe el README pensando en ti mismo dentro de 6 meses.",
      "Los diagramas en Mermaid se ven directamente en GitHub.",
      "Revisa que los comandos funcionen en una carpeta limpia.",
    ],
    criterioExito: "Alguien de la comunidad puede clonar tu repo y correr la dApp siguiendo solo tu README.",
    entrega: "Commit con el README y la documentación del contrato.",
    recursos: [
      { titulo: "GitHub · Diagramas con Mermaid", url: "https://docs.github.com/es/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams" },
      { titulo: "El libro de Rust · Comentarios de documentación", url: `${RUST_ES}/ch14-02-publishing-to-crates-io.html` },
    ],
  },
  30: {
    titulo: "Graduación",
    dificultad: "Fácil",
    concepto: `¡Llegaste! En 30 días pasaste de "Hola, Rust" a una dApp con contratos propios en una blockchain pública. Eso es mucho más de lo que la mayoría intenta.

Hoy cierras el ciclo y lo compartes:
• Tu repo con un commit por día es la prueba de constancia.
• Tus contratos en testnet son la prueba técnica.
• Tu dApp publicada es lo que puedes mostrar.

Cuenta tu historia en un hilo (X, LinkedIn o Discord): qué construiste, qué te costó, qué aprendiste. Etiqueta #AdventOfSoroban y #MintedInPE, y menciona a @BuildOnStellar y @StarMaker_LATAM, para que la comunidad te celebre en el muro.

¿Y después? Mainnet requiere un RPC de un proveedor, una auditoría seria y builds verificables. Pero esa es otra aventura.`,
    retos: {
      pena: {
        descripcion: "Publica un hilo con tu repo, tu dApp y lo que aprendiste. Comparte el enlace en la comunidad.",
      },
      builder: {
        descripcion: "Escribe una retrospectiva en `RETRO.md`: qué funcionó, qué no, qué días te costaron más y qué construirías ahora sobre Stellar.",
      },
      legendaria: {
        descripcion: "Devuelve algo al ecosistema: ayuda a alguien a terminar su reto, abre un PR a un proyecto open source de Stellar o propone un reto para la próxima edición.",
      },
    },
    pistas: [
      "Una captura de tu récord de commits dice más que mil palabras.",
      "Menciona a quienes te ayudaron en el camino.",
      "Celebra: ¡te lo ganaste!",
    ],
    criterioExito: "Publicaste tu proyecto y tu repo tiene tu récord de commits de diciembre.",
    entrega: "Último commit del reto: `RETRO.md` o el enlace a tu hilo en el README.",
    recursos: [
      { titulo: "Stellar · Proveedores de RPC (para mainnet)", url: `${DOCS}/data/apis/rpc/providers` },
      { titulo: "Stellar Community Fund", url: "https://communityfund.stellar.org" },
      { titulo: "@BuildOnStellar en X", url: "https://x.com/BuildOnStellar" },
      { titulo: "@StarMaker_LATAM en X", url: "https://x.com/StarMaker_LATAM" },
    ],
  },
};

const DIAS_DE_PENA = [6, 13, 20, 27];

const PENA_POR_SEMANA: Record<Semana, string> = {
  1: "Revisa tus ejercicios de Rust de los días 1 a 5: corre `cargo test` en cada carpeta y arregla lo que falte.",
  2: "Asegúrate de que tu Libro de visitas compila, tiene tests y emite eventos: mañana lo despliegas en testnet.",
  3: "Pon al día La Chanchita: autorización, errores, token y validaciones. Mañana toca auditarla.",
  4: "Revisa que tu dApp funcione de punta a punta en testnet antes de pulirla.",
};

function semanaDe(dia: number): Semana {
  if (dia <= 7) return 1;
  if (dia <= 14) return 2;
  if (dia <= 21) return 3;
  return 4;
}

function crearDia(dia: number): Challenge {
  const semana = semanaDe(dia);
  if (DIAS_DE_PENA.includes(dia)) {
    return {
      dia, semana, esDiaDePena: true, dificultad: "Fácil",
      titulo: "Día de repaso · Ponte al día",
      concepto: `Hoy no hay reto nuevo. Es domingo de repaso: aprovecha para terminar puertas pendientes, repasar lo aprendido y compartir tu avance con la comunidad.

${PENA_POR_SEMANA[semana]}

Recuerda que tu récord se mide en commits: un commit hoy (aunque sea un arreglo pequeño o una nota en el README) mantiene viva tu racha.`,
      retos: {
        pena: { descripcion: "Completa cualquier puerta pendiente de esta semana y súbela con un commit." },
        builder: { descripcion: "Refactoriza una de tus soluciones anteriores para que sea más clara, sin romper sus tests." },
        legendaria: { descripcion: "Ayuda a otra persona de la comunidad a resolver su reto (revisa su código o respóndele en Discord)." },
      },
      pistas: ["Revisa tus commits de la semana: ¿qué día quedó a medias?", "Pregunta en el Discord si te trabaste."],
      criterioExito: "Tienes al día las puertas de la semana o ayudaste a alguien a avanzar.",
      entrega: "Cualquier commit que te ponga al día (código, tests o README).",
      recursos: [{ titulo: "skills.stellar.org", url: "https://skills.stellar.org" }],
    };
  }
  const contenido = RETOS[dia];
  if (!contenido) throw new Error(`Falta el contenido del día ${dia}`);
  return { dia, semana, esDiaDePena: false, ...contenido };
}

export const CHALLENGES: Challenge[] = Array.from({ length: 30 }, (_, i) => crearDia(i + 1));

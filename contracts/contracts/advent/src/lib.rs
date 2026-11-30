#![no_std]
//! Advent of Soroban — registro on-chain de las puertas completadas.
//!
//! Cada participante firma con su propia cuenta para marcar una puerta (día 1–30).
//! El progreso se guarda como una máscara de bits `u32` (bit `n-1` = día `n`).

use soroban_sdk::{
    contract, contracterror, contractevent, contractimpl, contracttype, panic_with_error, Address,
    Env, Vec,
};

pub const TOTAL_DIAS: u32 = 30;

/// ~30 días de ledgers (5 s por ledger) para mantener vivo el progreso.
const TTL_UMBRAL: u32 = 17_280 * 15;
const TTL_EXTENDER: u32 = 17_280 * 30;

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)]
#[repr(u32)]
pub enum Error {
    DiaInvalido = 1,
    YaCompletado = 2,
}

#[contracttype]
#[derive(Clone)]
pub enum DataKey {
    Progreso(Address),
}

#[contractevent(topics = ["puerta"], data_format = "single-value")]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct PuertaCompletada {
    #[topic]
    pub participante: Address,
    pub dia: u32,
}

#[contract]
pub struct Advent;

#[contractimpl]
impl Advent {
    /// Marca la puerta `dia` como completada para `participante` (requiere su firma).
    /// Devuelve la nueva máscara de progreso.
    pub fn completar(env: Env, participante: Address, dia: u32) -> u32 {
        participante.require_auth();
        if dia == 0 || dia > TOTAL_DIAS {
            panic_with_error!(&env, Error::DiaInvalido);
        }
        let key = DataKey::Progreso(participante.clone());
        let actual: u32 = env.storage().persistent().get(&key).unwrap_or(0);
        let bit = 1u32 << (dia - 1);
        if actual & bit != 0 {
            panic_with_error!(&env, Error::YaCompletado);
        }
        let nuevo = actual | bit;
        env.storage().persistent().set(&key, &nuevo);
        env.storage()
            .persistent()
            .extend_ttl(&key, TTL_UMBRAL, TTL_EXTENDER);
        PuertaCompletada { participante, dia }.publish(&env);
        nuevo
    }

    /// Máscara de bits con las puertas completadas.
    pub fn progreso(env: Env, participante: Address) -> u32 {
        env.storage()
            .persistent()
            .get(&DataKey::Progreso(participante))
            .unwrap_or(0)
    }

    /// Lista de días completados, en orden.
    pub fn dias(env: Env, participante: Address) -> Vec<u32> {
        let mascara = Self::progreso(env.clone(), participante);
        let mut out = Vec::new(&env);
        for dia in 1..=TOTAL_DIAS {
            if mascara & (1 << (dia - 1)) != 0 {
                out.push_back(dia);
            }
        }
        out
    }

    /// Número de puertas completadas.
    pub fn total(env: Env, participante: Address) -> u32 {
        Self::progreso(env, participante).count_ones()
    }
}

mod test;

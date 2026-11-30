#![cfg(test)]

use super::*;
use soroban_sdk::{testutils::Address as _, vec, Address, Env};

fn setup() -> (Env, AdventClient<'static>) {
    let env = Env::default();
    env.mock_all_auths();
    let id = env.register(Advent, ());
    let client = AdventClient::new(&env, &id);
    (env, client)
}

#[test]
fn completa_puertas_y_lee_progreso() {
    let (env, client) = setup();
    let ana = Address::generate(&env);

    assert_eq!(client.total(&ana), 0);
    assert_eq!(client.completar(&ana, &1), 0b1);
    assert_eq!(client.completar(&ana, &3), 0b101);
    assert_eq!(client.completar(&ana, &30), 0b101 | (1 << 29));

    assert_eq!(client.total(&ana), 3);
    assert_eq!(client.dias(&ana), vec![&env, 1, 3, 30]);
}

#[test]
fn exige_firma_del_participante() {
    let (env, client) = setup();
    let ana = Address::generate(&env);
    client.completar(&ana, &5);
    let auths = env.auths();
    assert_eq!(auths.len(), 1);
    assert_eq!(auths[0].0, ana);
}

#[test]
fn el_progreso_es_por_participante() {
    let (env, client) = setup();
    let ana = Address::generate(&env);
    let beto = Address::generate(&env);
    client.completar(&ana, &2);
    assert_eq!(client.total(&beto), 0);
}

#[test]
fn rechaza_dias_fuera_de_rango() {
    let (env, client) = setup();
    let ana = Address::generate(&env);
    assert_eq!(client.try_completar(&ana, &0), Err(Ok(Error::DiaInvalido.into())));
    assert_eq!(client.try_completar(&ana, &31), Err(Ok(Error::DiaInvalido.into())));
}

#[test]
fn no_permite_completar_dos_veces() {
    let (env, client) = setup();
    let ana = Address::generate(&env);
    client.completar(&ana, &7);
    assert_eq!(client.try_completar(&ana, &7), Err(Ok(Error::YaCompletado.into())));
}

use serde::{Deserialize, Serialize};

#[derive(Debug, Deserialize, Serialize)]
pub enum Referencia {
    Chamado(String),
    Processo(String),
    GitLab(String),
}

impl Referencia {
    fn texto(&self) -> String {
        match self {
            Self::Chamado(id) => format!("Chamado {id}"),
            Self::Processo(numero) => format!("Processo SEI {numero}"),
            Self::GitLab(url) => url.clone(),
        }
    }
}

#[derive(Debug, Deserialize, Serialize)]
pub struct Atividade {
    pub data: String,
    pub entrega: String,
    pub descricao: String,
    pub referencias: Vec<Referencia>,
}

pub fn preparar(item: &Atividade) -> Result<String, String> {
    let descricao = item.descricao.trim();
    if descricao.is_empty() {
        return Err("Descreva o que foi feito.".into());
    }
    let mut linhas = vec![descricao.to_owned()];
    for referencia in &item.referencias {
        linhas.push(referencia.texto());
    }
    Ok(linhas.join("\n"))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn prepara_descricao_e_preserva_original() {
        let mut item = Atividade {
            data: "2026-12-18".into(),
            entrega: "Manutenção".into(),
            descricao: " Corrigi a consulta. ".into(),
            referencias: vec![Referencia::Chamado("0012".into())],
        };
        assert_eq!(
            preparar(&item).unwrap(),
            "Corrigi a consulta.\nChamado 0012"
        );
        assert_eq!(item.descricao, " Corrigi a consulta. ");
        item.referencias.clear();
        assert_eq!(preparar(&item).unwrap(), "Corrigi a consulta.");
        item.descricao = "  ".into();
        assert!(preparar(&item).is_err());
    }
}

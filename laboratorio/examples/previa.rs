use diario_pgd::{preparar, Atividade, Referencia};

fn main() -> Result<(), String> {
    let item = Atividade {
        data: "2026-12-18".into(),
        entrega: "Manutenção de sistemas".into(),
        descricao: "Corrigi a consulta de matrículas e validei o filtro por turma.".into(),
        referencias: vec![
            Referencia::Chamado("0012".into()),
            Referencia::Processo("00000.000000/2026-00".into()),
            Referencia::GitLab("https://gitlab.example.org/equipe/app/-/merge_requests/42".into()),
        ],
    };
    println!("{}", preparar(&item)?);
    Ok(())
}

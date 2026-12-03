import { Link } from "react-router-dom";

const UPDATED_AT = "3 de dezembro de 2026";
const REPOSITORY_URL = "https://github.com/DaviMarqs/viajero";

/**
 * Termos de privacidade do Viajero. O texto descreve o que o código faz hoje
 * (dados guardados, serviços externos, o que fica visível para outras pessoas).
 * Ao mudar o tratamento de dados no app, atualize esta página e UPDATED_AT.
 */
export default function Privacy() {
  return (
    <main id="main-content" className="mx-auto max-w-3xl space-y-8 px-6 py-12">
      <header className="space-y-3">
        <p className="text-sm text-muted-foreground">
          <Link to="/register">← Voltar ao cadastro</Link>
        </p>
        <h1 className="page-title">Termos de privacidade</h1>
        <p className="text-sm text-muted-foreground">Última atualização: {UPDATED_AT}</p>
        <p className="leading-7">
          O Viajero é um projeto acadêmico de planejamento de viagens com apoio de inteligência
          artificial. Esta página explica quais dados pessoais o Viajero guarda, para que usa, com
          quem compartilha e quais escolhas você tem. Ao criar uma conta, você concorda com este
          tratamento.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="section-title">1. Dados que guardamos</h2>
        <ul className="list-disc space-y-2 pl-6 leading-7">
          <li><strong>Conta:</strong> nome, sobrenome, nome de exibição, email e senha. A senha é guardada só como hash (PBKDF2), nunca em texto.</li>
          <li><strong>Perfil:</strong> foto de perfil, se você enviar uma, aeroporto de origem e moeda de exibição.</li>
          <li><strong>DNA do viajante:</strong> estilo, ritmo, conforto, notas de interesse e as observações que você escrever.</li>
          <li><strong>Preferências de cada viagem:</strong> orçamento, datas, companhia, hospedagem, deslocamento, interesses, preferências alimentares e necessidades de acessibilidade.</li>
          <li><strong>Roteiros, favoritos de roteiro e avaliações</strong> que você criar.</li>
          <li><strong>Registro de atividades:</strong> eventos como cadastro, login, buscas de destino e geração de roteiro, ligados à sua conta, para segurança e diagnóstico de erros.</li>
        </ul>
        <p className="leading-7">
          Preferências alimentares e necessidades de acessibilidade são opcionais. Informe só se
          quiser que o roteiro leve isso em conta.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="section-title">2. Para que usamos</h2>
        <ul className="list-disc space-y-2 pl-6 leading-7">
          <li>Manter sua conta e sua sessão.</li>
          <li>Recomendar destinos e gerar roteiros de acordo com o seu DNA e com as preferências da viagem.</li>
          <li>Converter valores para a moeda que você escolher.</li>
          <li>Investigar erros e uso indevido.</li>
        </ul>
        <p className="leading-7">Não vendemos seus dados e não usamos seus dados para publicidade.</p>
      </section>

      <section className="space-y-3">
        <h2 className="section-title">3. Serviços externos</h2>
        <p className="leading-7">Para funcionar, o Viajero envia alguns dados a serviços de terceiros:</p>
        <ul className="list-disc space-y-2 pl-6 leading-7">
          <li>
            <strong>Provedores de IA (DeepSeek, Groq e Google Gemini):</strong> recebem o seu DNA do
            viajante, as preferências da viagem e o destino para gerar roteiros, sugerir e descrever
            destinos. Não enviamos nome, email nem senha.
          </li>
          <li><strong>Firecrawl:</strong> quando ativo, recebe o nome do destino pesquisado para buscar informações públicas na web.</li>
          <li><strong>Frankfurter:</strong> fornece cotações de moedas. Não recebe dados da sua conta.</li>
          <li><strong>Unsplash e Wikimedia:</strong> hospedam as imagens de destinos. O seu navegador carrega as imagens diretamente desses serviços.</li>
        </ul>
        <p className="leading-7">Cada serviço tem a própria política de privacidade.</p>
      </section>

      <section className="space-y-3">
        <h2 className="section-title">4. O que outras pessoas podem ver</h2>
        <ul className="list-disc space-y-2 pl-6 leading-7">
          <li>Um roteiro pronto passa a ser público quando recebe uma avaliação. A versão pública não mostra dados do dono.</li>
          <li>As avaliações mostram o nome de exibição e a foto de quem avaliou.</li>
          <li>O restante (perfil, DNA, preferências e roteiros sem avaliação) fica visível só para você.</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="section-title">5. Dados no seu navegador</h2>
        <p className="leading-7">
          O Viajero guarda no armazenamento local do navegador o token de acesso, os dados básicos
          da conta, os destinos favoritos e o rascunho do planejamento em andamento. Ao sair da
          conta, o token e os dados da conta são apagados. Os destinos favoritos e os rascunhos
          podem ser apagados limpando os dados do site no navegador.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="section-title">6. Seus direitos</h2>
        <p className="leading-7">
          Pela Lei Geral de Proteção de Dados (Lei 13.709/2018), você pode pedir acesso, correção
          ou exclusão dos seus dados. Você corrige nome, foto, DNA e preferências pela página de
          perfil. A exclusão da conta ainda não está disponível no app: peça pelo canal de contato
          abaixo.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="section-title">7. Contato</h2>
        <p className="leading-7">
          Dúvidas e pedidos sobre seus dados podem ser enviados pelo{" "}
          <a href={REPOSITORY_URL} target="_blank" rel="noreferrer">repositório do projeto no GitHub</a>.
        </p>
      </section>
    </main>
  );
}

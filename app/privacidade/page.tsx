import type { Metadata } from 'next';
import { Nav, Footer } from '../components/SiteChrome';

export const metadata: Metadata = {
  title: 'Política de Privacidade — Quissues',
  description: 'Como o Quissues trata os seus dados pessoais, de acordo com a LGPD.',
  alternates: { canonical: '/privacidade' },
};

export default function Privacidade() {
  return (
    <>
      <Nav />
      <main className="prose">
        <h1>Política de Privacidade</h1>
        <p className="updated">Última atualização: 26 de outubro de 2026</p>

        <p>
          O Quissues é um projeto da Quiso Lab (Quissumua Cardoso Soluções Tecnológicas LTDA), responsável pelo tratamento
          dos dados descritos aqui, nos termos da Lei Geral de Proteção de Dados (Lei nº 13.709/2018).
        </p>

        <h2>Quais dados coletamos</h2>
        <ul>
          <li>
            <strong>Lista de espera:</strong> seu e-mail e se você é vibe coder ou dev.
          </li>
          <li>
            <strong>Relato de problema:</strong> a ferramenta que você usa, a descrição do problema, seu e-mail (opcional) e
            se você autoriza a publicação anônima do relato.
          </li>
          <li>
            <strong>Prevenção de abuso:</strong> um código irreversível (hash) gerado a partir do seu endereço IP, guardado
            por no máximo um dia. Não guardamos o IP em si.
          </li>
        </ul>
        <p>Não usamos cookies de rastreamento nem ferramentas de publicidade.</p>

        <h2>Para que usamos</h2>
        <ul>
          <li>Enviar casos novos e novidades do Quissues para quem entrou na lista.</li>
          <li>Escolher os problemas que viram casos e avisar quem enviou o relato, quando houver e-mail.</li>
          <li>Publicar o relato de forma anônima, apenas quando você autorizar, sem dados que identifiquem você ou seu app.</li>
          <li>Proteger o site contra spam e uso abusivo.</li>
        </ul>
        <p>
          As bases legais são o seu consentimento (lista de espera, contato e publicação do relato) e o legítimo interesse
          (segurança do site). Não vendemos nem compartilhamos seus dados para marketing de terceiros.
        </p>

        <h2>Onde ficam os dados</h2>
        <p>
          Os dados ficam em um banco de dados hospedado pela Railway, que pode armazená-los fora do Brasil, com medidas de
          segurança adequadas. O acesso é restrito à equipe da Quiso Lab.
        </p>

        <h2>Por quanto tempo</h2>
        <p>
          Mantemos seu e-mail enquanto você estiver na lista e os relatos enquanto forem úteis para o projeto. Você pode
          pedir a exclusão a qualquer momento.
        </p>

        <h2>Seus direitos</h2>
        <p>
          Você pode pedir acesso, correção, exclusão ou portabilidade dos seus dados e revogar o consentimento quando quiser.
          Basta escrever para <a href="mailto:inocencio.cardoso@quisolab.com">inocencio.cardoso@quisolab.com</a>.
          Respondemos em até 15 dias.
        </p>

        <h2>Mudanças</h2>
        <p>Se esta política mudar, atualizamos a data no topo desta página.</p>
      </main>
      <Footer />
    </>
  );
}

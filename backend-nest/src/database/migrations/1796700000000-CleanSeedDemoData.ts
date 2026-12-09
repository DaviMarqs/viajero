import { MigrationInterface, QueryRunner } from 'typeorm';

/*
 * Limpa os dados de demonstração dos destinos do seed: tira os nomes "Seed" e os textos de teste
 * ("ficticia para teste"), acentua resumos e tags, troca a foto de Lisboa (era do Porto) e deixa os
 * perfis de custo realistas (Buenos Aires passa para USD: o peso argentino oscila muito).
 * Banco vazio: os UPDATEs não afetam nada e o seed (já corrigido) é carregado depois.
 * Sem down: os valores antigos eram dados de teste.
 */
export class CleanSeedDemoData1796700000000 implements MigrationInterface {
  name = 'CleanSeedDemoData1796700000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const statements = [
      "UPDATE destinations_destination SET summary = 'Capital costeira com miradouros, bairros históricos, gastronomia e acesso fácil por trem.' WHERE slug = 'lisbon'",
      "UPDATE destinations_destination SET summary = 'Metrópole com templos, gastronomia, tecnologia, bairros temáticos e transporte eficiente.' WHERE slug = 'tokyo'",
      "UPDATE destinations_destination SET summary = 'Praias, montanhas, música, mirantes e experiências ao ar livre.' WHERE slug = 'rio-de-janeiro'",
      "UPDATE destinations_destination SET summary = 'Arquitetura europeia, cafés, tango, parques e restaurantes tradicionais.' WHERE slug = 'buenos-aires'",
      "UPDATE destinations_destination SET hero_image_url = 'https://images.unsplash.com/photo-1585208798174-6cedd86e019a?auto=format&fit=crop&w=1600&q=80' WHERE slug = 'lisbon' AND hero_image_url LIKE '%photo-1555881400-74d7acaacd8b%'",
      "UPDATE destinations_destinationcostprofile SET currency_code = 'EUR', daily_budget_low = 65.00, daily_budget_mid = 130.00, daily_budget_high = 260.00, notes = 'Valores diários por pessoa em euros: hospedagem, refeições, passeios e transporte local.' WHERE destination_id = (SELECT id FROM destinations_destination WHERE slug = 'lisbon')",
      "UPDATE destinations_destinationcostprofile SET currency_code = 'JPY', daily_budget_low = 9000.00, daily_budget_mid = 18000.00, daily_budget_high = 35000.00, notes = 'Valores diários por pessoa em ienes: hospedagem, refeições, passeios e transporte local.' WHERE destination_id = (SELECT id FROM destinations_destination WHERE slug = 'tokyo')",
      "UPDATE destinations_destinationcostprofile SET currency_code = 'BRL', daily_budget_low = 180.00, daily_budget_mid = 380.00, daily_budget_high = 850.00, notes = 'Valores diários por pessoa em reais: hospedagem, refeições, passeios e transporte local.' WHERE destination_id = (SELECT id FROM destinations_destination WHERE slug = 'rio-de-janeiro')",
      "UPDATE destinations_destinationcostprofile SET currency_code = 'USD', daily_budget_low = 45.00, daily_budget_mid = 90.00, daily_budget_high = 200.00, notes = 'Valores diários por pessoa em dólares (o peso argentino oscila muito): hospedagem, refeições, passeios e transporte local.' WHERE destination_id = (SELECT id FROM destinations_destination WHERE slug = 'buenos-aires')",
      "UPDATE destinations_pointofinterest SET name = 'Torre de Belém', summary = 'Monumento histórico à beira do Tejo.' WHERE name = 'Torre de Belem' AND destination_id = (SELECT id FROM destinations_destination WHERE slug = 'lisbon')",
      "UPDATE destinations_pointofinterest SET name = 'Torre de Belém', summary = 'Monumento histórico à beira do Tejo.' WHERE name = 'Torre de Belém' AND destination_id = (SELECT id FROM destinations_destination WHERE slug = 'lisbon')",
      "UPDATE destinations_pointofinterest SET name = 'Time Out Market', summary = 'Mercado gastronômico com várias opções locais.' WHERE name = 'Time Out Market' AND destination_id = (SELECT id FROM destinations_destination WHERE slug = 'lisbon')",
      "UPDATE destinations_pointofinterest SET name = 'Passeio de Tram 28', summary = 'Rota clássica do bonde elétrico pelos bairros históricos.' WHERE name = 'Passeio de Tram 28' AND destination_id = (SELECT id FROM destinations_destination WHERE slug = 'lisbon')",
      "UPDATE destinations_pointofinterest SET name = 'Hotel no Chiado', summary = 'Hospedagem central no Chiado, perto do metrô e das principais atrações.' WHERE name = 'Hotel Chiado Seed' AND destination_id = (SELECT id FROM destinations_destination WHERE slug = 'lisbon')",
      "UPDATE itineraries_itinerarydailyevent SET title = replace(title, 'Hotel Chiado Seed', 'Hotel no Chiado') WHERE title LIKE '%Hotel Chiado Seed%'",
      "UPDATE destinations_pointofinterest SET name = 'Templo Senso-ji', summary = 'Templo tradicional em Asakusa.' WHERE name = 'Templo Senso-ji' AND destination_id = (SELECT id FROM destinations_destination WHERE slug = 'tokyo')",
      "UPDATE destinations_pointofinterest SET name = 'Tsukiji Outer Market', summary = 'Mercado conhecido por frutos do mar e comida de rua.' WHERE name = 'Tsukiji Outer Market' AND destination_id = (SELECT id FROM destinations_destination WHERE slug = 'tokyo')",
      "UPDATE destinations_pointofinterest SET name = 'Shibuya Crossing', summary = 'Cruzamento icônico e área movimentada para fotos.' WHERE name = 'Shibuya Crossing' AND destination_id = (SELECT id FROM destinations_destination WHERE slug = 'tokyo')",
      "UPDATE destinations_pointofinterest SET name = 'Ryokan em Asakusa', summary = 'Hospedagem tradicional japonesa em Asakusa, perto do Senso-ji.' WHERE name = 'Ryokan Seed Tokyo' AND destination_id = (SELECT id FROM destinations_destination WHERE slug = 'tokyo')",
      "UPDATE itineraries_itinerarydailyevent SET title = replace(title, 'Ryokan Seed Tokyo', 'Ryokan em Asakusa') WHERE title LIKE '%Ryokan Seed Tokyo%'",
      "UPDATE destinations_pointofinterest SET name = 'Cristo Redentor', summary = 'Monumento no Corcovado com vista panorâmica.' WHERE name = 'Cristo Redentor' AND destination_id = (SELECT id FROM destinations_destination WHERE slug = 'rio-de-janeiro')",
      "UPDATE destinations_pointofinterest SET name = 'Confeitaria Colombo', summary = 'Café histórico no centro do Rio.' WHERE name = 'Confeitaria Colombo' AND destination_id = (SELECT id FROM destinations_destination WHERE slug = 'rio-de-janeiro')",
      "UPDATE destinations_pointofinterest SET name = 'Trilha Morro da Urca', summary = 'Trilha leve com vista para a Baía de Guanabara.' WHERE name = 'Trilha Morro da Urca' AND destination_id = (SELECT id FROM destinations_destination WHERE slug = 'rio-de-janeiro')",
      "UPDATE destinations_pointofinterest SET name = 'Hotel em Copacabana', summary = 'Hospedagem na orla de Copacabana, perto da praia e do metrô.' WHERE name = 'Hotel Copacabana Seed' AND destination_id = (SELECT id FROM destinations_destination WHERE slug = 'rio-de-janeiro')",
      "UPDATE itineraries_itinerarydailyevent SET title = replace(title, 'Hotel Copacabana Seed', 'Hotel em Copacabana') WHERE title LIKE '%Hotel Copacabana Seed%'",
      "UPDATE destinations_pointofinterest SET name = 'Teatro Colón', summary = 'Teatro histórico com visitas guiadas.' WHERE name = 'Teatro Colon' AND destination_id = (SELECT id FROM destinations_destination WHERE slug = 'buenos-aires')",
      "UPDATE destinations_pointofinterest SET name = 'Teatro Colón', summary = 'Teatro histórico com visitas guiadas.' WHERE name = 'Teatro Colón' AND destination_id = (SELECT id FROM destinations_destination WHERE slug = 'buenos-aires')",
      "UPDATE destinations_pointofinterest SET name = 'Café Tortoni', summary = 'Café tradicional de 1858 na Avenida de Mayo.' WHERE name = 'Cafe Tortoni' AND destination_id = (SELECT id FROM destinations_destination WHERE slug = 'buenos-aires')",
      "UPDATE destinations_pointofinterest SET name = 'Café Tortoni', summary = 'Café tradicional de 1858 na Avenida de Mayo.' WHERE name = 'Café Tortoni' AND destination_id = (SELECT id FROM destinations_destination WHERE slug = 'buenos-aires')",
      "UPDATE destinations_pointofinterest SET name = 'Show de tango com jantar', summary = 'Jantar com show de tango tradicional em San Telmo.' WHERE name = 'Show de Tango Seed' AND destination_id = (SELECT id FROM destinations_destination WHERE slug = 'buenos-aires')",
      "UPDATE itineraries_itinerarydailyevent SET title = replace(title, 'Show de Tango Seed', 'Show de tango com jantar') WHERE title LIKE '%Show de Tango Seed%'",
      "UPDATE destinations_pointofinterest SET name = 'Hotel em Palermo', summary = 'Hospedagem em Palermo, bairro de parques, bares e restaurantes.' WHERE name = 'Hotel Palermo Seed' AND destination_id = (SELECT id FROM destinations_destination WHERE slug = 'buenos-aires')",
      "UPDATE itineraries_itinerarydailyevent SET title = replace(title, 'Hotel Palermo Seed', 'Hotel em Palermo') WHERE title LIKE '%Hotel Palermo Seed%'",
      "UPDATE destinations_poitag SET name = 'História' WHERE slug = 'historia'",
      "UPDATE destinations_poitag SET name = 'Família' WHERE slug = 'familia'",
    ];
    for (const statement of statements) await queryRunner.query(statement);
  }

  public async down(): Promise<void> {
    // Dados de teste antigos não são restaurados.
  }
}

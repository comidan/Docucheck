Feature: BAN-43 Reset dei filtri dell'elenco documenti
  L'operatore può cancellare contemporaneamente tutti i filtri e la ricerca. Fonte: story BAN-43.
  L'elenco usa dati locali, gli esiti disponibili sono OK, Warning e Non Conforme e mantiene l'ordine originale.

  @accessibilita
  Scenario: SC-13 Presenza del pulsante di reset
    Given un filtro esito è attivo
    When l'operatore visualizza i filtri
    Then il pulsante Pulisci Filtri è visibile e abilitato

  @felice
  Scenario: SC-14 Reset dei filtri attivi
    Given il filtro esito è Warning e la ricerca è "2026"
    When l'operatore pulisce i filtri
    Then tutti i filtri e la ricerca sono vuoti
    And l'elenco completo è ripristinato

  @limite
  Scenario: SC-15 Reset con filtri già vuoti
    Given tutti i filtri e la ricerca sono vuoti
    When l'operatore pulisce i filtri
    Then l'elenco completo rimane invariato senza chiamate di rete

  @limite
  Scenario Outline: SC-16 Reset con ricerca testuale a lunghezza limite
    Given una ricerca di <lunghezza> caratteri
    When l'operatore pulisce i filtri
    Then tutti i filtri e la ricerca sono vuoti
    And l'elenco completo è ripristinato

    Examples:
      | lunghezza |
      | 1         |
      | 255       |

  @negativo
  Scenario Outline: SC-17 Reset con ricerca vuota o fuori dominio
    Given la ricerca contiene <valore>
    When l'operatore pulisce i filtri
    Then tutti i filtri e la ricerca sono vuoti
    And l'elenco completo è ripristinato

    Examples:
      | valore    |
      | vuoto     |
      | %%%$$$!!! |
      | spazi     |

  @combinazioni
  Scenario Outline: SC-18 Reset con diverse combinazioni di filtri
    Given il filtro esito è <esito> e la ricerca è <ricerca>
    When l'operatore pulisce i filtri
    Then tutti i filtri e la ricerca sono vuoti
    And l'elenco completo è ripristinato

    Examples:
      | esito   | ricerca |
      | ok      | vuoto   |
      | failed  | doc_01  |
      | tutti   | 12345   |
      | warning | vuoto   |

  @accessibilita
  Scenario: SC-19 Accessibilità del pulsante di reset
    Given tutti i filtri e la ricerca sono vuoti
    When l'operatore visualizza i filtri
    Then Pulisci Filtri è un pulsante nativo abilitato con etichetta esplicita

  @regressione
  Scenario: SC-20 Mantenimento dell'ordine esistente dopo il reset
    Given un filtro esito è attivo
    When l'operatore pulisce i filtri
    Then l'elenco completo mantiene l'ordine originale dei documenti

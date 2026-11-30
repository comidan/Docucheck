Feature: BAN-41 Ripristino dei filtri al ritorno dal dettaglio
  I filtri dell'elenco seguono il collegamento al dettaglio e il ritorno diretto, non la navigazione dal menu. Fonte: story BAN-41.

  @felice
  Scenario: SC-10 Persistenza dei filtri al ritorno dal dettaglio
    Given il filtro esito "failed" e la ricerca "documento_test"
    When apro un dettaglio e torno direttamente all'elenco
    Then i filtri ripristinati sono "failed" e "documento_test"
    And i risultati rispettano entrambi i filtri

  @limite
  Scenario: SC-11 Ritorno senza filtri
    Given il filtro esito "Tutti" e la ricerca ""
    When apro un dettaglio e torno direttamente all'elenco
    Then i filtri ripristinati sono "Tutti" e ""
    And i risultati rispettano entrambi i filtri

  @negativo
  Scenario: SC-12 Nuovo accesso senza stato di sessione
    Given il filtro esito "ok" e la ricerca ""
    When apro un nuovo elenco senza parametri
    Then i filtri ripristinati sono "Tutti" e ""

  @limite
  Scenario Outline: SC-13 Valori limite della ricerca
    Given il filtro esito "Tutti" e la ricerca "<ricerca>"
    When apro un dettaglio e torno direttamente all'elenco
    Then i filtri ripristinati sono "Tutti" e "<ricerca>"
    And i risultati rispettano entrambi i filtri

    Examples:
      | ricerca                                                                                              |
      | a                                                                                                    |
      | abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKL |

  @negativo
  Scenario Outline: SC-14 Caratteri speciali nella ricerca
    Given il filtro esito "Tutti" e la ricerca "<ricerca>"
    When apro un dettaglio e torno direttamente all'elenco
    Then i filtri ripristinati sono "Tutti" e "<ricerca>"
    And i risultati rispettano entrambi i filtri

    Examples:
      | ricerca                   |
      | <script>alert(1)</script> |
      | %20%2F%3F                 |
      | ' OR '1'='1               |

  @combinazioni
  Scenario Outline: SC-15 Combinazioni di esito e ricerca
    Given il filtro esito "<esito>" e la ricerca "<ricerca>"
    When apro un dettaglio e torno direttamente all'elenco
    Then i filtri ripristinati sono "<esito>" e "<ricerca>"
    And i risultati rispettano entrambi i filtri

    Examples:
      | esito   | ricerca      |
      | ok      | fattura_2026 |
      | failed  |              |
      | Tutti   | nota_credito |
      | warning | doc_firmato  |

  @accessibilita
  Scenario: SC-16 Annuncio testuale dei filtri
    Given il filtro esito "failed" e la ricerca "documento_test"
    When apro un dettaglio e torno direttamente all'elenco
    Then il riepilogo accessibile indica esito e ricerca

  @regressione
  Scenario: SC-17 Ritorno dal menu senza filtri
    Given il filtro esito "ok" e la ricerca "contratto"
    When apro un dettaglio e torno direttamente all'elenco
    And navigo alla dashboard e apro l'elenco dal menu
    Then i filtri ripristinati sono "Tutti" e ""

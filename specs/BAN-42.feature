Feature: BAN-42 Ricerca combinata dei documenti
  La story BAN-42 richiede esito e ricerca su ID o nome file in logica AND.

  @felice
  Scenario: SC-7 Combinazione filtro esito e ricerca testuale con risultati
    Given documenti con diversi esiti e nomi
    When seleziono "KO" e cerco "estratto_conto_2026"
    Then vedo solo i documenti KO corrispondenti al testo

  @limite
  Scenario Outline: SC-8 Ricerca combinata con stringhe di lunghezza limite
    Given documenti con diversi esiti e nomi
    When seleziono "OK" e cerco una stringa lunga <lunghezza> caratteri
    Then ottengo <numero> documenti

    Examples:
      | lunghezza | numero |
      | 0         | 2      |
      | 1         | 2      |
      | 2         | 1      |

  @negativo
  Scenario: SC-9 Nessuna corrispondenza per la combinazione dei filtri
    Given documenti con diversi esiti e nomi
    When seleziono "Da verificare" e cerco "inesistente"
    Then non vedo documenti e compare "Nessun documento corrisponde ai criteri inseriti"

  @limite
  Scenario Outline: SC-10 Ricerca combinata con stringhe massime e caratteri speciali
    Given documenti con testo lungo e caratteri speciali
    When seleziono "OK" e cerco una stringa lunga <lunghezza> caratteri
    Then la ricerca applicata ha lunghezza <applicata> e trova il documento

    Examples:
      | lunghezza | applicata |
      | 255       | 255       |
      | 256       | 255       |

  @negativo
  Scenario Outline: SC-11 Input non validi o fuori dominio
    Given documenti con diversi esiti e nomi
    When imposto l'esito <esito> e il testo <testo>
    Then compare l'errore <messaggio>

    Examples:
      | esito    | testo    | messaggio                                |
      | Invalido | doc_2026 | Valore filtro esito non consentito       |
      | failed   | spazi    | Inserire una stringa di ricerca valida  |

  @combinazioni
  Scenario Outline: SC-12 Combinazioni multiple di esito e ricerca
    Given documenti con diversi esiti e nomi
    When seleziono <esito> e cerco <testo>
    Then vedo soltanto il documento <id>

    Examples:
      | esito        | testo   | id       |
      | OK           | fattura | ok-1     |
      | KO           | 12345   | ko-12345 |
      | Da verificare | report | warn-1   |

  @accessibilita
  Scenario: SC-13 Accessibilità visiva dei filtri applicati
    Given documenti con diversi esiti e nomi
    When seleziono "KO" e cerco "estratto_conto_2026"
    Then il riepilogo testuale accessibile indica "Filtri attivi: Esito KO AND Ricerca 'estratto_conto_2026'"

  @regressione
  Scenario: SC-14 Mantenimento del comportamento standard senza filtri
    Given documenti con diversi esiti e nomi
    When non imposto esito o testo
    Then vedo tutti i documenti senza riepilogo dei filtri

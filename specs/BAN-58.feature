Feature: BAN-58 Evidenziazione dei documenti in attesa da oltre due giorni lavorativi
  La story BAN-58 richiede un contatore accessibile e un'evidenziazione per i documenti Da verificare in attesa da più di 2 giorni lavorativi.

  @felice
  Scenario: SC-1 Evidenziazione di un documento in attesa da tre giorni
    Given un documento in stato "Da verificare" da 3 giorni lavorativi
    When l'operatore visualizza la lista documenti
    Then il documento mostra l'evidenziazione e il contatore "3 giorni"

  @limite
  Scenario Outline: SC-2 Contatore per durate superiori alla soglia
    Given un documento in stato "Da verificare" da <giorni_attesa> giorni lavorativi
    When l'operatore visualizza la lista documenti
    Then il contatore visibile mostra "<valore_contatore>"

    Examples:
      | giorni_attesa | valore_contatore |
      | 2.1           | 2.1 giorni       |
      | 3             | 3 giorni         |
      | 99            | 99 giorni        |

  @negativo
  Scenario Outline: SC-3 Nessun alert per valori di permanenza non validi
    Given un documento in stato "Da verificare" con un valore di permanenza pari a <valore_invalido>
    When l'operatore visualizza la lista documenti
    Then l'evidenziazione e il contatore non sono visibili

    Examples:
      | valore_invalido |
      | ""              |
      | non numerico    |
      | -1              |

  @accessibilita
  Scenario: SC-4 Visualizzazione dell'alert visivo e del contatore
    Given un documento in stato "Da verificare" da 3 giorni lavorativi
    When l'operatore visualizza la lista documenti
    Then il documento mostra un'evidenziazione visiva chiaramente distinguibile
    And è visibile il contatore con il valore "3 giorni"

  @limite
  Scenario Outline: SC-5 Verifica della soglia limite per l'evidenziazione
    Given un documento in stato "Da verificare" da <giorni_attesa> giorni lavorativi
    When l'operatore visualizza la lista documenti
    Then l'evidenziazione visiva deve essere <stato_evidenza>

    Examples:
      | giorni_attesa | stato_evidenza |
      | 1             | ASSENTE        |
      | 2             | ASSENTE        |
      | 3             | PRESENTE       |

  @limite
  Scenario Outline: SC-6 Verifica dei valori limite esatti e dei casi estremi
    Given un documento in stato "Da verificare" da <giorni_attesa> giorni lavorativi
    When l'operatore visualizza la lista documenti
    Then l'evidenziazione visiva deve essere <stato_evidenza>
    And il contatore deve essere <stato_contatore>

    Examples:
      | giorni_attesa | stato_evidenza | stato_contatore |
      | 0             | ASSENTE        | ASSENTE         |
      | 2.1           | PRESENTE       | "2.1 giorni"    |
      | 99            | PRESENTE       | "99 giorni"     |

  @negativo
  Scenario Outline: SC-7 Gestione di dati non validi o mancanti per il calcolo dei giorni
    Given un documento in stato "Da verificare" con un valore di permanenza pari a <valore_invalido>
    When l'operatore visualizza la lista documenti
    Then l'evidenziazione visiva è assente
    And il contatore non è visibile

    Examples:
      | valore_invalido |
      | ""              |
      | non numerico    |
      | -1              |
      | mancante        |
      | NaN             |
      | Infinity        |

  @combinazioni
  Scenario Outline: SC-8 Combinazione di stato del documento e giorni di permanenza
    Given un documento in stato <stato_documento> da <giorni_attesa> giorni lavorativi
    When l'operatore visualizza la lista documenti
    Then l'evidenziazione visiva deve essere <stato_evidenza>
    And il contatore deve essere <stato_contatore>

    Examples:
      | stato_documento | giorni_attesa | stato_evidenza | stato_contatore |
      | "Approvato"     | 3             | ASSENTE        | ASSENTE         |
      | "Rifiutato"     | 4             | ASSENTE        | ASSENTE         |
      | "Da verificare" | 3             | PRESENTE       | VISIBILE        |

  @accessibilita
  Scenario: SC-9 Accessibilità dell'evidenziazione visiva per utenti con disabilità visive
    Given un documento in stato "Da verificare" da 3 giorni lavorativi
    When l'operatore visualizza la lista documenti
    Then l'evidenziazione include il testo "In attesa da oltre 2 giorni"
    And l'elemento è identificabile tramite screen reader con l'attributo aria-label appropriato

  @regressione
  Scenario Outline: SC-10 Verifica del comportamento dei documenti sotto la soglia dei 2 giorni
    Given un documento in stato "Da verificare" da <giorni_attesa> giorni lavorativi
    When l'operatore visualizza la lista documenti
    Then il documento non subisce variazioni di stile rispetto al design standard
    And il contatore non è mostrato

    Examples:
      | giorni_attesa |
      | 1             |
      | 2             |

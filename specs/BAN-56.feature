Feature: BAN-56 Rimozione dell'evidenza dopo la revisione manuale
  La lista evidenzia e mostra i giorni lavorativi solo per i documenti ancora in attesa di verifica. Fonte: story Jira BAN-56.

  @felice
  Scenario: SC-8 Rimozione immediata dell'evidenza al cambio stato
    Given un documento evidenziato in stato "Da verificare" da 3 giorni lavorativi
    When l'operatore modifica l'esito del documento in "Approvato"
    Then l'evidenziazione visiva deve sparire immediatamente dalla lista
    And il contatore dei giorni di attesa non deve più essere visibile

  @limite
  Scenario Outline: SC-9 Rimozione evidenza con valori limite di giorni di attesa
    Given un documento evidenziato in stato "Da verificare" da <giorni> giorni lavorativi
    When l'operatore modifica l'esito del documento in "Rifiutato"
    Then l'evidenziazione visiva deve sparire immediatamente dalla lista
    And il contatore dei giorni di attesa non deve più essere visibile

    Examples:
      | giorni |
      | 0      |
      | 1      |
      | 2      |
      | 3      |
      | 999    |

  @negativo
  Scenario Outline: SC-10 Modifica esito con dati non validi o azioni non permesse
    Given un documento evidenziato in stato "Da verificare" da 3 giorni lavorativi
    When l'operatore tenta di modificare l'esito del documento in "<nuovo_stato>"
    Then l'esito del documento non viene modificato
    And l'evidenziazione visiva deve rimanere visibile nella lista
    And il contatore dei giorni di attesa deve continuare a mostrare 3 giorni

    Examples:
      | nuovo_stato   |
      | ""            |
      | NonValido     |
      | 12345         |
      | Da verificare |

  @combinazioni
  Scenario Outline: SC-11 Rimozione evidenza con combinazioni di stati e ruoli operatore
    Given un documento evidenziato in stato "Da verificare" da 3 giorni lavorativi
    And un operatore con ruolo "<ruolo>"
    When l'operatore modifica l'esito del documento in "<nuovo_stato>"
    Then l'evidenziazione visiva deve sparire immediatamente dalla lista
    And il contatore dei giorni di attesa non deve più essere visibile

    Examples:
      | ruolo       | nuovo_stato |
      | Supervisore | Approvato   |
      | Supervisore | Rifiutato   |
      | Standard    | Approvato   |
      | Standard    | Rifiutato   |

  @accessibilita
  Scenario: SC-12 Accessibilità della rimozione dell'evidenziazione visiva
    Given un documento evidenziato in stato "Da verificare" da 3 giorni lavorativi con etichetta testuale di avviso "In attesa di verifica"
    When l'operatore modifica l'esito del documento in "Approvato"
    Then l'evidenziazione visiva deve sparire immediatamente dalla lista
    And l'etichetta testuale di avviso "In attesa di verifica" deve essere rimossa per gli screen reader
    And il contatore dei giorni di attesa non deve più essere letto dalle tecnologie assistive

  @regressione
  Scenario: SC-13 Mantenimento dell'evidenziazione se lo stato rimane invariato
    Given un documento evidenziato in stato "Da verificare" da 3 giorni lavorativi
    When l'operatore visualizza il documento senza modificarne lo stato
    Then l'evidenziazione visiva deve rimanere visibile nella lista
    And il contatore dei giorni di attesa deve continuare a mostrare 3 giorni

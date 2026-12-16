Feature: BAN-55 Calcolo dei giorni lavorativi di attesa
  La story BAN-55 conta il tempo nello stato Da verificare escludendo sabato e domenica, ma non le festività.

  @felice
  Scenario: SC-1 Calcolo corretto dei giorni lavorativi durante la settimana
    Given un documento Da verificare da lunedì alle 09:00
    When il calcolo avviene mercoledì alle 09:00
    Then risultano 2 giorni lavorativi

  @limite
  Scenario Outline: SC-2 Calcolo dei giorni lavorativi a cavallo del weekend
    Given un documento Da verificare da <inizio> alle 10:00
    When il calcolo avviene <fine> alle 10:00
    Then risultano <attesi> giorni lavorativi

    Examples:
      | inizio  | fine    | attesi |
      | Venerdì | Lunedì  | 1      |
      | Venerdì | Martedì | 2      |
      | Giovedì | Lunedì  | 2      |
      | Sabato  | Lunedì  | 0      |

  @negativo
  Scenario: SC-3 Documento non in stato Da verificare
    Given un documento approvato da 5 giorni
    When il sistema calcola il tempo di attesa
    Then il contatore non è valorizzato

  @limite
  Scenario Outline: SC-4 Calcolo dei giorni lavorativi con valori limite e soglie particolari
    Given un documento Da verificare da <inizio> alle <ora_inizio>
    When il calcolo avviene <fine> alle <ora_fine>
    Then risultano <attesi> giorni lavorativi

    Examples:
      | inizio  | ora_inizio | fine    | ora_fine | attesi |
      | Lunedì  | 09:00      | Lunedì  | 09:00    | 0      |
      | Lunedì  | 09:00      | Lunedì  | 08:59    | 0      |
      | Lunedì  | 09:00      | Martedì | 08:59    | 0      |
      | Lunedì  | 09:00      | Martedì | 09:00    | 1      |
      | Lunedì  | 09:00      | Martedì | 09:01    | 1      |
      | Venerdì | 18:00      | Sabato  | 18:00    | 0      |
      | Sabato  | 00:00      | Domenica | 23:59   | 0      |
      | Venerdì | 18:00      | Lunedì  | 17:59    | 0      |
      | Venerdì | 18:00      | Lunedì  | 18:00    | 1      |

  @negativo
  Scenario Outline: SC-5 Calcolo con dati mancanti o non validi
    Given un documento Da verificare con data di ingresso <inizio>
    When il calcolo usa la data <fine>
    Then il contatore non è valorizzato

    Examples:
      | inizio   | fine     |
      | vuota    | valida   |
      | valida   | vuota    |
      | invalida | valida   |
      | valida   | invalida |

  @combinazioni
  Scenario Outline: SC-6 Permanenza a cavallo di più weekend
    Given un documento Da verificare da <inizio> della settimana 1
    When il calcolo avviene <fine> della settimana <settimana>
    Then risultano <attesi> giorni lavorativi

    Examples:
      | inizio  | fine    | settimana | attesi |
      | Lunedì  | Venerdì | 1         | 4      |
      | Lunedì  | Lunedì  | 2         | 5      |
      | Venerdì | Venerdì | 3         | 10     |

  @regressione
  Scenario: SC-7 Le festività infrasettimanali sono giorni lavorativi ordinari
    Given un documento Da verificare da mercoledì 24 dicembre 2025 alle 09:00
    When il calcolo avviene giovedì 25 dicembre 2025 alle 09:00
    Then risultano 1 giorni lavorativi

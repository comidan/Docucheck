Feature: BAN-57 Ordinamento prioritario dei documenti
  La story BAN-57 richiede priorità in lista oltre due giorni lavorativi, senza modificare l'assegnazione.

  @felice
  Scenario: SC-6 Ordinamento prioritario dei documenti scaduti
    Given documenti in attesa da 1, 2, 3 e 4 giorni lavorativi
    When l'operatore accede alla lista documenti
    Then i documenti da 3 e 4 giorni precedono quelli da 1 e 2 giorni

  @limite
  Scenario: SC-7 Coesistenza dell'ordinamento con i filtri attivi
    Given documenti di diversi tipi con attese di 1 e 3 giorni
    When l'operatore filtra per tipo documento
    Then compaiono solo i documenti del tipo scelto con il prioritario per primo

  @limite
  Scenario Outline: SC-8 Verifica dei valori limite per il tempo di attesa dei documenti
    Given un documento con attesa di <giorni_attesa> giorni lavorativi
    When l'operatore accede alla lista documenti
    Then il documento appartiene alla sezione <posizione>

    Examples:
      | giorni_attesa | posizione   |
      | 0             | standard    |
      | 1.9           | standard    |
      | 2             | standard    |
      | 2.1           | prioritaria |
      | 3             | prioritaria |
      | 100           | prioritaria |

  @negativo
  Scenario: SC-9 Gestione di dati di attesa non validi o mancanti
    Given documenti con attesa mancante, non numerica o fuori dominio e documenti validi
    When l'operatore accede alla lista documenti
    Then i documenti con attesa non valida seguono quelli standard senza errori

  @combinazioni
  Scenario: SC-10 Coesistenza di ordinamento prioritario con filtri multipli e ricerca testuale
    Given documenti con diversi esiti, tipi e nomi
    When l'operatore combina filtri e ricerca testuale
    Then compaiono solo i documenti corrispondenti con il prioritario per primo

  @accessibilita
  Scenario: SC-11 Evidenza visiva accessibile per i documenti in attesa prioritaria
    Given documenti in attesa prioritaria e standard
    When l'operatore visualizza la lista documenti
    Then solo il documento prioritario mostra l'etichetta testuale Prioritario

  @regressione
  Scenario: SC-12 Integrità delle logiche di assegnazione automatica esistenti
    Given un documento in attesa da 3 giorni lavorativi
    When il documento viene elaborato e visualizzato nella lista
    Then le regole e l'esito restano invariati e i dati originali non cambiano

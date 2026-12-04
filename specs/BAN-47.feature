Feature: Motivazione della modifica manuale dell'esito
  La story BAN-47 richiede una motivazione obbligatoria prima di applicare localmente una modifica manuale.

  @accessibilita
  Scenario: SC-1 Apertura del pop-up alla modifica dell'esito
    Given l'operatore è sulla schermata di dettaglio di un documento
    When modifica l'esito da "KO" a "OK"
    Then viene richiesto l'inserimento della motivazione
    And il primo controllo del pop-up è il motivo predefinito

  @negativo
  Scenario: SC-2 Salvataggio senza motivo predefinito
    Given il pop-up di motivazione è aperto
    When l'operatore salva senza selezionare un motivo
    Then appare l'errore "Selezionare un motivo predefinito"

  @limite @felice
  Scenario Outline: SC-3 Validazione lunghezza del testo libero
    Given il pop-up di motivazione è aperto
    When l'operatore salva con motivo selezionato e testo di <lunghezza> caratteri
    Then il risultato della validazione è "<esito>"
    Examples:
      | lunghezza | esito |
      | 0 | Successo |
      | 4000 | Successo |
      | 4001 | Errore: superato il limite massimo di 4000 caratteri |

  @limite
  Scenario Outline: SC-4 Ulteriori valori limite del testo libero
    Given il pop-up di motivazione è aperto
    When l'operatore salva con motivo selezionato e testo di <lunghezza> caratteri
    Then il risultato della validazione è "<esito>"
    Examples:
      | lunghezza | esito |
      | 1 | Successo |
      | 3999 | Successo |

  @negativo
  Scenario: SC-5 Testo composto solo da spazi
    Given il pop-up di motivazione è aperto
    When l'operatore salva con motivo selezionato e solo spazi nel testo
    Then appare l'errore "Il testo libero non può contenere solo spazi vuoti"

  @combinazioni
  Scenario Outline: SC-6 Combinazione di motivo e testo
    Given il pop-up di motivazione è aperto
    When l'operatore salva con motivo "<motivo>" e testo "<testo>"
    Then il risultato della validazione è "<esito>"
    Examples:
      | motivo | testo | esito |
      |  | Testo valido | Errore: Selezionare un motivo predefinito |
      | Errore Tecnico |  | Successo |
      | Errore Tecnico | Testo valido | Successo |

  @accessibilita
  Scenario: SC-7 Ordine di navigazione ed etichette del pop-up
    Given il pop-up di motivazione è aperto
    When l'operatore naviga con la tastiera
    Then motivo, testo, Salva e Annulla hanno etichette esplicite e ordine logico

  @regressione
  Scenario: SC-8 Annullamento della modifica
    Given l'operatore ha richiesto la modifica da "KO" a "OK"
    When annulla il pop-up
    Then l'esito originale resta "KO"

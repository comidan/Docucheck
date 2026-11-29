Feature: BAN-34 Evidenziazione dei documenti con confidenza bassa
  Come operatore
  voglio individuare i documenti con confidenza di estrazione bassa
  per verificarli rapidamente nell'elenco documenti
  La soglia è l'80% (0.8) con confronto stretto: sotto la soglia compare l'alert. Fonte: story BAN-34.

  @felice
  Scenario: SC-1 Visualizzazione alert in elenco
    Given documenti con confidenza di estrazione al 75%, 80% e 79.9%
    When l'operatore visualizza l'elenco documenti
    Then solo i documenti sotto l'80% mostrano l'alert arancione e il motivo

  @limite
  Scenario Outline: SC-2 Soglia dell'80% sui valori limite
    Given un documento con confidenza di estrazione <confidenza>
    When l'operatore visualizza l'elenco documenti
    Then l'alert di confidenza bassa è <alert>

    Examples:
      | confidenza | alert    |
      | 0          | visibile |
      | 0.5        | visibile |
      | 0.7999     | visibile |
      | 0.8        | assente  |
      | 0.8001     | assente  |
      | 1          | assente  |

  @negativo
  Scenario: SC-3 Confidenza non disponibile
    Given un documento senza un valore numerico di confidenza
    When l'operatore visualizza l'elenco documenti
    Then l'alert di confidenza bassa non compare

  @accessibilita
  Scenario: SC-4 L'alert non dipende solo dal colore
    Given un documento con confidenza di estrazione al 50%
    When l'operatore visualizza l'elenco documenti
    Then l'alert ha un testo esplicito e il ruolo "status"
    And l'icona è nascosta agli screen reader

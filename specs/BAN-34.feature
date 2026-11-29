Feature: BAN-34 Evidenziazione dei documenti con confidenza bassa
  Come operatore
  voglio individuare i documenti con confidenza di estrazione bassa
  per verificarli rapidamente nell'elenco documenti

  Scenario: SC-1 Visualizzazione alert in elenco
    Given documenti con confidenza di estrazione al 75%, 80% e 79.9%
    When l'operatore visualizza l'elenco documenti
    Then solo i documenti sotto l'80% mostrano l'alert arancione e il motivo

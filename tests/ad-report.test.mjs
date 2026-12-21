import { test } from "node:test";
import assert from "node:assert/strict";
import { readReport, aggregate, total } from "../apps/web/app/ad-report.ts";
test("relatório diário em reais e agrupamento por canal e período", () => {
  const data = readReport(
    'Resumo\nDia;Campanha;Custo;Cliques;Conversões\n01/01/2026;"Verão; Leste";1.500,98;100;4\n08/01/2026;"Verão; Leste";100,50;1;0\nTotal:;--;--;--;--',
    "Google Ads",
  );
  const extra = readReport(
    "Date,Campaign name,Spend,Clicks\n2026-01-08,Verão; Leste,4.25,8",
    "TikTok Ads",
  );
  assert.equal(total(data, "spend"), 1601.48);
  const report = aggregate([...data, ...extra], 7, "2026-01-08");
  assert.equal(report.campaigns.length, 2);
  assert.equal(total(report.visible, "clicks"), 9);
  assert.equal(total(report.visible, "conversions"), null);
  assert.equal(total(report.campaigns[0], "conversions"), 0);
  assert.equal(report.daily.length, 7);
  assert.equal(total(report.daily.at(-1).rows, "spend"), 104.75);
});
test("relatório rejeita dias inválidos, textos em vez de valores e moedas diferentes", () => {
  for (const row of [
    "2026-02-30,a,9,8,BRL",
    "2026-02-28,a,abc,8,BRL",
    "2026-02-28,a,9,8,USD",
  ]) {
    assert.throws(() =>
      readReport("Date,Campaign,Cost,Clicks,Currency\n" + row, "Google Ads"),
    );
  }
});

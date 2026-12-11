/* Critérios objetivos: não usar limites percentuais sem referência documentada. */
function renderFinancialAlerts(selected){
  const cents=v=>Math.round(v*100)/100;
  const alerts=[],comparisons=[],summaryRows=[],context=[];
  for(const m of selected){
    const R=rev(m),E=exp(m),result=cents(R-E),delta=cents(m.balance-m.opening),diff=cents(m.balance-(m.opening+R-E));
    summaryRows.push([m.label,money(R),money(E),money(result),money(delta),money(diff)]);
    if(result<0)alerts.push(note(m.label+": déficit de "+money(-result),"Receitas inferiores às despesas em "+money(-result)+"."));
    if(delta<0)alerts.push(note(m.label+": redução do saldo financeiro",money(m.opening)+" → "+money(m.balance)+"; redução de "+money(-delta)+". Pode refletir o resultado do período."));
    if(diff!==0)alerts.push(note(m.label+": diferença na conciliação aritmética", "Saldo calculado: "+money(m.opening+R-E)+"; saldo informado: "+money(m.balance)+". Diferença: "+money(diff)+". Verificar os registros."));
    if(Number.isFinite(m.budgetExpenses)&&m.budgetExpenses>=0&&cents(E-m.budgetExpenses)>0)alerts.push(note(m.label+": despesas acima do orçamento informado","Despesas: "+money(E)+"; orçamento aprovado informado: "+money(m.budgetExpenses)+". Diferença: "+money(E-m.budgetExpenses)+"."));
    const i=months.indexOf(m);
    if(i>0){
      const prev=months[i-1],change=cents(E-exp(prev));
      if(change>0)alerts.push(note(m.label+": aumento das despesas totais",prev.label+": "+money(exp(prev))+" → "+money(E)+" ("+(exp(prev)>0?"+"+pct(change/exp(prev)*100):"sem base percentual")+")."));
      const detail=(old,now)=>Object.entries(now).filter(([k,v])=>Object.hasOwn(old,k)&&cents(v-old[k])>0).sort((a,b)=>(b[1]-old[b[0]])-(a[1]-old[a[0]])).map(([k,v])=>[k,money(old[k]),money(v),"+"+money(cents(v-old[k])),old[k]>0?"+"+pct((v-old[k])/old[k]*100):"—"]);
      const g=detail(groups(prev),groups(m)),d=detail(flat(prev),flat(m));
      comparisons.push("<h3>"+prev.label+" → "+m.label+"</h3><p>Despesas totais: "+money(exp(prev))+" → "+money(E)+" ("+(change>0?"+":"")+money(change)+(exp(prev)>0?"; "+(change>0?"+":"")+pct(change/exp(prev)*100):"")+").</p><h3>Grupos com aumento</h3>"+(g.length?tbl(g,["Grupo","Mês anterior","Mês atual","Diferença","Variação"]):"<p>Nenhum aumento em grupos comparáveis.</p>")+"<h3>Rubricas detalhadas com aumento</h3>"+(d.length?tbl(d,["Rubrica","Mês anterior","Mês atual","Diferença","Variação"]):"<p>Nenhum aumento em rubricas comparáveis.</p>"));
    }else comparisons.push("<p>"+m.label+": sem mês anterior disponível na base para comparação.</p>");
    if((m.revenues["Taxa extra"]||0)>0)context.push(note(m.label+": taxas extras de "+money(m.revenues["Taxa extra"]),"A destinação e a conformidade dependem de orçamento, atas e documentação comprobatória.","Informação"));
    if(!Number.isFinite(m.budgetExpenses))context.push("<p>"+m.label+": orçamento aprovado não disponível na base; não foi possível comparar despesas com o orçamento.</p>");
  }
  return panel("Sinais de atenção ("+alerts.length+")",alerts.length?alerts.join(""):"<p>Nenhum dos critérios objetivos avaliáveis apresentou ocorrência neste período. Isso não equivale à aprovação das contas.</p>")+panel("Resumo financeiro por mês",tbl(summaryRows,["Mês","Receitas","Despesas","Resultado","Variação do saldo","Diferença na conciliação"]))+panel("Evolução das despesas — comparação com o mês anterior","<p>Todos os aumentos em rubricas presentes nos dois meses são apresentados, independentemente do percentual. Aumento não implica irregularidade. Rubricas ausentes não são tratadas como zero.</p>"+comparisons.join(""))+panel("Informações e limitações",context.join("")+"<p>Não se aplicam limites arbitrários de concentração ou crescimento. A conciliação é aritmética, não uma auditoria. Avaliações de conformidade exigem documentação e critérios fundamentados.</p>");
}

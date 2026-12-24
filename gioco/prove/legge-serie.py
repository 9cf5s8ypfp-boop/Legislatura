"""Legge i risultati delle serie: rielezioni con margine d'errore, leggi, regimi, errori."""
import json, sys, math, collections
def q(k, n):
    if not n: return "   -"
    p = k / n; m = 1.96 * math.sqrt(p * (1 - p) / n); return f"{p*100:3.0f}±{m*100:.0f} ({n})"
R = [json.loads(x) for f in sys.argv[1:] for x in open(f)]
print("partite", len(R), "errori", sum(1 for r in R if r["err"]))
for e in list({r["err"] for r in R if r["err"]})[:4]: print("  ", e)
g = collections.defaultdict(list)
for r in R: g[r["st"], r["p"]].append(r); g[r["st"], "TUTTI"].append(r); g[r["st"], "sinistra" if r["p"] in ("pd","m5","av","pe","iv") else "destra" if r["p"] in ("fdi","fi","le") else "fuori"].append(r)
print(f"{'stile':9}{'chi':9}{'primo voto':>13}{'1a rielez.':>14}{'2a rielez.':>14}{'3a+':>14}{'ritorno opp':>14}{'boc/app leg':>13}{'min<2':>7}{'min0':>6}{'storici':>8}{'deb':>5}{'spr':>5}{'ms':>6}")
for (st, p), l in sorted(g.items(), key=lambda x: (x[0][0], -len(x[1]))):
    v = [[0, 0] for _ in range(5)]
    for r in l:
        serie = 0
        for i, (m, prima, n, c, ora, magg) in enumerate(r["voti"]):
            w = ora == "g"
            if i == 0: v[0][0] += w; v[0][1] += 1; serie = 1 if w else 0; continue
            if prima == "g":
                k = min(3, max(1, serie)); v[k][0] += w; v[k][1] += 1
            else: v[4][0] += w; v[4][1] += 1
            serie = serie + 1 if w and prima == "g" else (1 if w else 0)
    a = sum(r["app"] for r in l); b = sum(r["boc"] for r in l); n = len(l); mg = sum(r["mg"] for r in l) / 60 or 1
    print(f"{st:9}{p:9}{q(*v[0]):>13}{q(*v[1]):>14}{q(*v[2]):>14}{q(*v[3]):>14}{q(*v[4]):>14}{b/mg:6.1f}/{a/mg:<6.1f}{sum(r['min']<2 for r in l)/n*100:6.1f}%{sum(r['min']<1 for r in l)/n*100:5.1f}%{sum(r['sto']>0 for r in l)/n*100:7.0f}%{sum(r['deb'] for r in l)/n:5.0f}{sum(r['spr'] for r in l)/n:5.0f}{sum(r['ms'] for r in l)/n:6.0f}")

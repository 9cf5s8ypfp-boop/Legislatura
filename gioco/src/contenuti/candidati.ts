/* Politici reali legati a ogni Regione, per le candidature. Che si candidino davvero lo decide la partita: qui c'è solo chi potrebbe farlo.
   Quando i nomi finiscono si passa ai politici nazionali del partito, e solo alla fine a nomi di fantasia. Formato: partito|nome;... */
const l = (s: string) => s.split(";").map((x) => { const [p, nome] = x.split("|"); return { p: p!, nome: nome! }; });
export const CANDIDATI: Record<string, { p: string; nome: string }[]> = {
  pie: l("pd|Gianna Pentenero;pd|Stefano Lo Russo;pd|Daniele Valle;m5|Chiara Appendino;m5|Sarah Disabato;av|Marco Grimaldi;fdi|Elena Chiorino;fdi|Augusta Montaruli;fi|Roberto Pella;le|Riccardo Molinari;iv|Silvia Fregolent"),
  aos: l("aut|Luigi Bertschy;aut|Luciano Caveri;pd|Fabio Protasoni;av|Chiara Minelli;fdi|Alberto Zucchi;fi|Emily Rini;le|Marialice Boldi"),
  lom: l("pd|Emilio Del Bono;pd|Pierfrancesco Majorino;pd|Giorgio Gori;m5|Nicola Di Marco;av|Onorio Rosati;az|Lisa Noja;fdi|Carlo Fidanza;fi|Alessandro Sorte;fi|Alessandro Cattaneo;le|Massimiliano Romeo;le|Massimo Garavaglia"),
  tre: l("pd|Franco Ianeselli;pd|Alessio Manica;av|Lucia Coppola;m5|Alex Marini;az|Francesco Valduga;fdi|Francesca Gerosa;le|Roberto Paccher;aut|Arno Kompatscher;aut|Dieter Steger"),
  ven: l("pd|Giacomo Possamai;pd|Andrea Martella;pd|Giovanni Manildo;av|Luana Zanella;fdi|Luca De Carlo;fdi|Raffaele Speranzon;fi|Flavio Tosi;le|Roberto Marcato;aut|Riccardo Szumski"),
  fri: l("pd|Debora Serracchiani;pd|Francesco Russo;av|Furio Honsell;fdi|Luca Ciriani;fdi|Fabio Scoccimarro;fi|Riccardo Riccardi;le|Barbara Zilli;aut|Massimo Moretuzzo"),
  lig: l("pd|Andrea Orlando;pd|Davide Natale;m5|Luca Pirondini;av|Ferruccio Sansa;fdi|Matteo Rosso;fi|Carlo Bagnasco;le|Alessandro Piana;le|Edoardo Rixi;nm|Ilaria Cavo;iv|Raffaella Paita"),
  emi: l("pd|Matteo Lepore;pd|Vincenzo Colla;pd|Irene Priolo;m5|Marco Croatti;av|Silvia Zamboni;fdi|Marta Evangelisti;fdi|Galeazzo Bignami;fi|Valentina Castaldini;le|Jacopo Morrone"),
  tus: l("pd|Simona Bonafè;pd|Emiliano Fossi;pd|Alessandra Nardini;m5|Irene Galletti;m5|Luca Rossi Romanelli;av|Lorenzo Falchi;av|Massimiliano Ghimenti;iv|Stefania Saccardi;fdi|Alessandro Tomasi;fdi|Francesco Michelotti;fi|Marco Stella;le|Elena Meini"),
  umb: l("pd|Tommaso Bori;pd|Anna Ascani;m5|Thomas De Luca;av|Fabio Barcaioli;fdi|Marco Squarta;fdi|Franco Zaffini;fi|Andrea Romizi;le|Donatella Tesei"),
  mar: l("pd|Matteo Ricci;pd|Valeria Mancinelli;pd|Chantal Bomprezzi;m5|Marta Ruggeri;av|Andrea Nobili;fi|Francesco Battistoni;fdi|Guido Castelli;fi|Daniele Silvetti;le|Mirco Carloni"),
  laz: l("pd|Daniele Leodori;pd|Nicola Zingaretti;m5|Roberta Lombardi;av|Filiberto Zaratti;az|Alessio D’Amato;fdi|Roberta Angelilli;fdi|Paolo Trancassini;fi|Claudio Fazzone;le|Claudio Durigon"),
  abr: l("pd|Silvio Paolucci;pd|Luciano D’Alfonso;m5|Francesco Taglieri;fdi|Etel Sigismondi;fdi|Guido Quintino Liris;fi|Nazario Pagano;le|Vincenzo D’Incecco"),
  mol: l("pd|Micaela Fanelli;pd|Vittorino Facciolla;m5|Roberto Gravina;m5|Andrea Greco;fdi|Costanzo Della Porta;le|Aldo Patriciello"),
  cam: l("pd|Gaetano Manfredi;pd|Mario Casillo;m5|Gilda Sportiello;av|Francesco Emilio Borrelli;fdi|Edmondo Cirielli;fdi|Antonio Iannone;fi|Fulvio Martusciello;le|Gianpiero Zinzi"),
  apu: l("pd|Vito Leccese;pd|Francesco Boccia;m5|Mario Turco;m5|Leonardo Donno;av|Nichi Vendola;fdi|Marcello Gemmato;fdi|Francesco Ventola;fi|Mauro D’Attis;le|Roberto Marti"),
  bas: l("pd|Piero Marrese;pd|Roberto Cifarelli;m5|Arnaldo Lomuti;fdi|Gianni Rosa;fdi|Cosimo Latronico;fi|Francesco Cupparo;le|Francesco Fanelli"),
  cal: l("pd|Nicola Irto;pd|Giuseppe Falcomatà;m5|Pasquale Tridico;av|Mimmo Lucano;fdi|Wanda Ferro;fdi|Fausto Orsomarso;fi|Francesco Cannizzaro;le|Filippo Mancuso"),
  sic: l("pd|Anthony Barbagallo;pd|Peppe Provenzano;m5|Giuseppe Antoci;m5|Nuccio Di Paola;av|Leoluca Orlando;sn|Cateno De Luca;fdi|Nello Musumeci;fi|Giorgio Mulè;fi|Matilde Siracusano;le|Luca Sammartino;aut|Ismaele La Vardera"),
  sar: l("pd|Piero Comandini;pd|Giuseppe Meloni;m5|Ettore Licheri;av|Francesca Ghirra;av|Massimo Zedda;fdi|Paolo Truzzu;fi|Ugo Cappellacci;fi|Alessandra Zedda;aut|Renato Soru"),
};
/** La Regione di alcuni politici nazionali: lì possono candidarsi, altrove no. */
export const DI_CASA: Record<string, string> = Object.fromEntries(Object.entries({
  pie: "Alberto Cirio;Paolo Zangrillo;Gilberto Pichetto Fratin;Enrico Costa;Daniela Ruffino", lom: "Lorenzo Guerini;Antonio Misiani;Simona Malpezzi;Chiara Braga;Devis Dori;Tino Magni;Silvia Sardone;Igor Iezzi;Simona Bordonali;Gian Marco Centinaio;Licia Ronzulli;Letizia Moratti;Mariastella Gelmini;Maurizio Lupi;Ilaria Salis;Giulia Pastorella;Fabrizio Benzoni",
  ven: "Alessandro Zan;Cristina Guarda;Aurora Floridia;Luca Zaia;Alberto Stefani;Erika Stefani;Lorenzo Fontana;Adolfo Urso;Antonio De Poli;Martina Semenzato", fri: "Massimiliano Fedriga;Vannia Gava;Stefano Patuanelli;Walter Rizzetto;Ettore Rosato", emi: "Graziano Delrio;Paola De Micheli;Maria Cecilia Guerra;Tommaso Foti;Stefania Ascari;Matteo Richetti",
  tus: "Dario Nardella;Giovanni Donzelli;Erica Mazzetti;Deborah Bergamini;Matteo Renzi;Maria Elena Boschi", umb: "Marina Sereni;Elisabetta Piccolotti;Raffaele Nevi", mar: "Irene Manzi", laz: "Ignazio Marino;Ilaria Cucchi;Fabio Rampelli;Maurizio Gasparri;Antonio Tajani;Alessandra Maiorino;Francesco Silvestri;Arianna Meloni;Francesco Lollobrigida;Carlo Calenda",
  cam: "Arturo Scotto;Peppe De Cristofaro;Franco Mari;Sergio Costa;Agostino Santillo;Vincenzo Amendola;Mara Carfagna;Antonio D’Alessio", bas: "Roberto Speranza", cal: "Vittoria Baldino;Anna Laura Orrico;Roberto Occhiuto;Domenico Furgiuele", sic: "Barbara Floridia;Valentina D’Orso;Davide Faraone;Saverio Romano;Laura Castelli",
}).flatMap(([r, l]) => l.split(";").map((n) => [n, r])));
/** Dopo questo mese (fine 2037) la generazione di oggi lascia il campo. */
export const FINE_GENERAZIONE = 120;

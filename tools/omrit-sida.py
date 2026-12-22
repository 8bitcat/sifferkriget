# Före/efter-sidan i Kontrolltornet: python tools/omrit-sida.py
import os
from PIL import Image
S='tools/out/omritning/'; U='D:/GamesProjects/kontrolltorn/app/rapporter/sifferkriget-omritning/'; os.makedirs(U+'b',exist_ok=True)
D=[('platser','Platserna',[('plats-stad','Staden'),('plats-oken','Öknen'),('plats-djungel','Djungeln'),('plats-vinter','Snöfjället'),('plats-hav','Havsbron'),('plats-vulkan','Vulkanen'),('plats-kristall','Kristallerna'),('plats-moln','Molnen')]),
('bossar','Bossarna',[('boss','Bossen'),('storboss','Storbossen'),('megaboss','Megabossen'),('kristalljatten','Kristalljätten'),('titanen','Titanen')]),
('truppen','Truppen och sakerna på banan',[('trupp','Blå soldater'),('roda','Röda armén'),('portar','Portarna'),('lada','Vapenlådan'),('tunna','Tunnorna'),('mal','Målet på håll'),('malgang','Målgången')]),
('vapen','Vapnen',[('vapen-gevar','Gevär'),('vapen-kulspruta','Kulspruta'),('vapen-hagel','Hagelgevär'),('vapen-raket','Raketgevär'),('vapen-laser','Laser'),('vapen-plasma','Plasma'),('vapen-blixt','Blixt')]),
('menyer','Menyer och rutor',[('ui-meny','Menyn'),('ui-menyny','Menyn för en ny spelare'),('ui-karta','Banor'),('ui-butikbild','Butiken'),('ui-samling','Uniformer'),('ui-installningar','Inställningar'),('ui-lagen','Lägen'),('ui-lager','Lägret'),('ui-gava','Dagens gåva'),('ui-vapen','Vapennivåer'),('ui-paus','Paus'),('ui-tunna','Efter en förlust'),('ui-vinst','Resultatet'),('ui-erbjudande','Erbjudandet'),('ui-notis','Notisfrågan'),('ui-guidebana','Guiden i banan'),('ui-boss','Bosslisten'),('ui-skold','Förmågan')])]
n=0; ut=''; nav=''
for i,t,L in D:
    ut+=f'<section id="{i}"><h2>{t}</h2><div class="gal">'; nav+=f'<a href="#{i}">{t}</a>'
    for f,namn in L:
        for k in ('fore','efter'):
            im=Image.open(f'{S}{f}-{k}.png').convert('RGB'); w=600; im.resize((w,round(im.height*w/im.width)),Image.LANCZOS).save(f'{U}b/{f}-{k}.jpg',quality=84)
        ut+=f'<div class="par"><h3>{namn}</h3><figure><img loading="lazy" src="b/{f}-fore.jpg" alt="{namn} före"><figcaption>Före</figcaption></figure><figure><img loading="lazy" src="b/{f}-efter.jpg" alt="{namn} efter"><figcaption class="e">Efter</figcaption></figure></div>'; n+=1
    ut+='</div></section>'
open(U+'index.html','w',encoding='utf8').write(f'''<!doctype html><html lang="sv"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Add & Conquer – omritningen, före och efter</title><style>
body{{margin:0;background:#141c2e;color:#eef4ff;font:16px/1.5 system-ui,sans-serif}}header{{background:#1c2842;padding:18px 20px;border-bottom:3px solid #2a86ee}}h1{{margin:0 0 6px;font-size:23px}}header p{{margin:0 0 6px;color:#c3d0ea;max-width:900px}}header ul{{margin:6px 0 0;padding-left:20px;color:#c3d0ea;max-width:900px}}
nav{{position:sticky;top:0;background:#141c2ef2;padding:4px 12px;overflow-x:auto;white-space:nowrap;z-index:2;border-bottom:1px solid #2b3b5e}}nav a{{color:#7fc2ff;text-decoration:none;margin-right:14px;font-size:15px;display:inline-block;padding:10px 0}}
main{{max-width:1500px;margin:0 auto;padding:12px}}section{{scroll-margin-top:50px;margin-bottom:28px}}h2{{font-size:20px;border-bottom:2px solid #2b3b5e;padding-bottom:4px}}.gal{{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:12px}}
.par{{display:grid;grid-template-columns:1fr 1fr;gap:8px;background:#1c2842;padding:10px;border-radius:8px}}.par h3{{grid-column:1/-1;margin:0;font-size:16px}}figure{{margin:0}}img{{width:100%;height:auto;display:block;border-radius:4px}}figcaption{{font-size:13px;color:#9fb0d0}}figcaption.e{{color:#8be39c;font-weight:600}}
</style></head><body><header><h1>Add & Conquer – all grafik omritad</h1><p>{n} vyer, före till vänster och efter till höger. Stilen är spelets egen: slipade låg-poly-former med ljus uppifrån vänster. Den är ute som självuppdatering 1.2.1. Stäng appen och öppna den igen två gånger så syns den.</p>
<ul><li>Alla 70 modeller, åtta platser med egen himmel, fem bossar, sju vapen, portar, tunnor och lådor.</li><li>Egna ikoner i stället för emojier, och menyer i samma slipade form.</li><li>Rättat på vägen: sifferrutan över truppen var för hög, bosslisten låg över vapnet, och Stäng i Butiken hamnade utanför skärmen på små telefoner.</li><li>Kvar: nya App Store-bilder och appikon, i nästa appversion.</li></ul></header><nav>{nav}</nav><main>{ut}</main></body></html>'''); print(n,'vyer')

# Harnish Portfolio Studio

## VS Codeમાં શરૂ કરો

1. ZIP Extract કરીને Portfolio ફોલ્ડર VS Codeમાં ખોલો.
2. Terminal ખોલીને node -v લખો. Node.js 20 અથવા વધુ નવું વર્ઝન જરૂરી છે.
3. F5 દબાવો અથવા Terminalમાં node server.js ચલાવો. Windowsમાં Start.bat પણ ચલાવી શકો છો.
4. http://127.0.0.1:4321 ખોલો. Live Server અથવા સીધી HTML ફાઇલમાં ડેટા ફક્ત તે બ્રાઉઝરમાં રહે છે. PC અને બ્રાઉઝર સ્ટોરેજ અલગ છે. બ્રાઉઝર ડેટા સાફ કરવાથી બ્રાઉઝરમાં સાચવેલું કામ જતું રહી શકે છે. Export માટે Start.bat વાપરો.
5. Add project ક્લિક કરો. એક પ્રોજેક્ટમાં એક મૂળ ફાઇલ અને એક વૈકલ્પિક JPG, PNG કે WebP કવર મૂકો. કવર 10 MB સુધી રાખો. ઘણી ફાઇલો અલગથી મૂકવા About me માં સોફ્ટવેર ખોલો.
6. કાર્ડ ખોલીને નામ, કેટેગરી, નોંધ અને કવર બદલી શકો છો. Delete કરવાથી સ્થાનિક કૉપી કાયમ માટે કાઢી નાખવામાં આવશે. મૂળ ફાઇલ બદલવા નવો પ્રોજેક્ટ બનાવો.
7. નીચે Hide sample projects ક્લિક કરવાથી નમૂનાઓ છુપાશે. સર્વર બંધ કરવા Ctrl+C દબાવો.

## સ્ટોરેજ અને શેરિંગ

- કોઈ npm પેકેજની જરૂર નથી. ફાઇલો storage ફોલ્ડરમાં છે. બેકઅપ માટે આખું ફોલ્ડર સાચવો. જૂની ઑનલાઇન સાઇટ સાથે કોઈ સિંક નથી.
- AI, PSD, CDR, પ્રોજેક્ટ ફાઇલો અને ZIP માટે કવર મૂકો. બ્રાઉઝર સપોર્ટ પ્રમાણે JPG, PNG, GIF, WebP, MP4, WebM, MP3, WAV અને PDF જોઈ શકાય છે.
- ક્લાયન્ટ માટે બીજું Terminal ખોલી node export.js ચલાવો. પહેલાં ઓછામાં ઓછો એક પ્રોજેક્ટ સેવ કરો. દરેક વખતે નવું showcase- ફોલ્ડર બનશે. તેમાં index.html ખોલી તપાસો અને માત્ર તે ફોલ્ડર શેર કરો.
- કવર હોય તો ફક્ત કવર જશે. કવર વગર ઉપર જણાવેલા પ્રિવ્યૂ ફોર્મેટની મૂળ ફાઇલ જશે. બાકીની ફાઇલ કવર વગર શેર થતી નથી. નામ અને નોંધ પણ જશે. ગોપનીય સામગ્રી તપાસી લો.
- આ સ્થાનિક એડિટરમાં લૉગિન નથી. સર્વરને ઇન્ટરનેટ પર ખુલ્લો મૂકશો નહીં.

## Customise

- public/index.html — name, introduction, skills
- public/style.css — theme, typography and mobile layout
- public/app.js — filters, sample artwork and editor. Append new categories to cats and adjust the category maximum in server.js. Keep existing category order.
- server.js — local file storage and downloads
- export.js — read-only client copy

## About me માં સોફ્ટવેર ફોલ્ડર

1. Photoshop, Illustrator, CorelDRAW, Premiere Pro કે After Effects પર ક્લિક કરો.
2. + New folder દબાવી નામ લખો. Create folder કરવાથી નવું ફોલ્ડર ખૂલશે. અંદર વધુ ફોલ્ડર બનાવી શકાય છે.
3. Upload files દબાવી એક કે ઘણી ફાઇલો પસંદ કરો અને Upload દબાવો. ફોલ્ડર ઉપરની લાઇનથી પાછા જઈ શકાય છે.
4. અહીં અપલોડ કરેલી ફાઇલો શરૂઆતમાં ફક્ત સ્થાનિક ફોલ્ડરમાં દેખાશે. ફાઇલ ખોલી Edit project માં કવર મૂકો અને પોર્ટફોલિયોમાં દેખાડવા Include in Selected work and client export પસંદ કરો. Software folder પસંદ કરીને જૂનો પ્રોજેક્ટ પણ ખસેડી શકો છો.
5. ફોલ્ડરની માહિતી storage/projects.json માં સાચવવામાં આવે છે. સોફ્ટવેરનું નામ દબાવવાથી વેબસાઇટમાં તેનું ફોલ્ડર ખૂલે છે.
6. જૂનું વર્ઝન વાપરતા હો તો સર્વર બંધ કરી જૂના storage ફોલ્ડરનો બેકઅપ લો. નવી ZIP અલગ ફોલ્ડરમાં ખોલો. જૂનું storage ફોલ્ડર નવા Portfolio ફોલ્ડરમાં કૉપી કર્યા પછી સર્વર શરૂ કરો.

## આખું ફોલ્ડર પસંદ કરવું

- Start.bat ચાલુ કરી Chrome કે Edge માં About → સોફ્ટવેર → Select folder ખોલો.
- Save inside થી સોફ્ટવેર અથવા પહેલેથી બનાવેલું સબફોલ્ડર પસંદ કરો. Choose Files પરથી તમારા PCનું આખું ફોલ્ડર પસંદ કરી બ્રાઉઝરનું Upload સ્વીકારો.
- Review file list માં ફાઇલો ચકાસો અને Import folder દબાવો. અપલોડ પૂર્ણ થાય ત્યાં સુધી પેજ ખુલ્લું રાખો.
- ખાલી ફોલ્ડર બ્રાઉઝર મોકલતું નથી. જરૂર હોય તો + New folder વાપરો. સમાન નામનું ફોલ્ડર હોય તો નવી નંબરવાળી કૉપી બને છે.
- આ ફાઇલોની કૉપી છે. મૂળ ફોલ્ડરમાં કરેલા પછીના ફેરફારો આપમેળે સિંક થતા નથી. મોટા વિડિયો માટે પૂરતી જગ્યા રાખો અને Start.bat વાપરો.

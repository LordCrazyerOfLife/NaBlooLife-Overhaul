/* Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados. */
/* [data] Noticias historicas 1800-1899 y 1980-1989 (history-news-data.js). Solo datos.
 *
 * window.FL_HISTORY_NEWS = { y: ano, c: [paises] o "*" (mundial), t: texto corto neutral en INGLES,
 *                            w: impacto 1-5, a: 1 si la fecha es dudosa }
 *   c usa los codigos de countries.js. w: 1 = menor, 3 = importante, 5 = punto de giro mundial.
 *   Mismo formato que EVENTS de timeline.js. Hechos conocidos y verificables, tono sobrio,
 *   sin gore ni glorificacion de la violencia. No sustituye a timeline.js: lo complementa.
 */
(() => {
  "use strict";
  if (window.FL_HISTORY_NEWS) return;

  const EVENTS = [
    // ---------------------------------------------------------------- 1800-1809
    { y: 1800, c: "*", t: "The Second League of Armed Neutrality is formed against Britain", w: 1 },
    { y: 1800, c: ["us"], t: "The United States government moves to Washington", w: 1 },
    { y: 1800, c: ["fr"], t: "Napoleon wins the Battle of Marengo in Italy", w: 2 },
    { y: 1800, c: ["gb"], t: "The Act of Union between Britain and Ireland is passed", w: 2 },
    { y: 1800, c: ["es"], t: "Spain cedes Louisiana back to France by a secret treaty", w: 2 },

    { y: 1801, c: ["gb"], t: "The union with Ireland creates the United Kingdom", w: 3 },
    { y: 1801, c: ["ru"], t: "Tsar Paul I is assassinated and Alexander I takes the throne", w: 2 },
    { y: 1801, c: ["us"], t: "Thomas Jefferson takes office in the first peaceful transfer of power", w: 2 },
    { y: 1801, c: ["eg"], t: "French forces in Egypt surrender to the British", w: 2 },
    { y: 1801, c: ["au"], t: "Matthew Flinders begins charting the Australian coastline", w: 1 },
    { y: 1801, c: ["at"], t: "The Treaty of Lunéville ends the war of the Second Coalition", w: 2 },

    { y: 1802, c: ["fr"], t: "Napoleon becomes Consul for Life", w: 2 },
    { y: 1802, c: ["gb"], t: "The Treaty of Amiens brings a short peace with France", w: 2 },
    { y: 1802, c: ["us"], t: "The United States Military Academy is founded at West Point", w: 1 },
    { y: 1802, c: ["in"], t: "The Treaty of Bassein brings the Marathas under British influence", w: 2 },
    { y: 1802, c: "*", t: "Napoleon restores slavery in the French colonies", w: 3 },

    { y: 1803, c: ["us"], t: "The United States buys the Louisiana Territory from France", w: 3 },
    { y: 1803, c: "*", t: "Britain declares war on France, ending the Peace of Amiens", w: 3 },
    { y: 1803, c: ["ie"], t: "Robert Emmet's uprising in Dublin is crushed", w: 1 },
    { y: 1803, c: ["in"], t: "The Second Anglo-Maratha War begins", w: 2 },
    { y: 1803, c: ["de"], t: "A sweeping reorganization of the German states is decreed", w: 1 },
    { y: 1803, c: ["ch"], t: "Napoleon imposes the Act of Mediation on Switzerland", w: 1 },

    { y: 1804, c: ["ht"], t: "Haiti declares independence from France", w: 3 },
    { y: 1804, c: ["fr"], t: "Napoleon crowns himself Emperor of the French", w: 3 },
    { y: 1804, c: "*", t: "The Napoleonic Code enters into force", w: 2 },
    { y: 1804, c: ["rs"], t: "The First Serbian Uprising begins against Ottoman rule", w: 2 },
    { y: 1804, c: ["gb"], t: "Richard Trevithick runs a steam locomotive on rails in Wales", w: 2 },
    { y: 1804, c: ["us"], t: "Lewis and Clark set out to explore the Louisiana Territory", w: 1 },

    { y: 1805, c: "*", t: "The British fleet wins at Trafalgar and rules the seas", w: 3 },
    { y: 1805, c: "*", t: "Napoleon defeats Austria and Russia at Austerlitz", w: 3 },
    { y: 1805, c: ["eg"], t: "Muhammad Ali takes power in Egypt", w: 2 },
    { y: 1805, c: ["it"], t: "Napoleon is crowned King of Italy", w: 1 },
    { y: 1805, c: ["gb"], t: "Admiral Nelson dies in the victory at Trafalgar", w: 2 },

    { y: 1806, c: "*", t: "The Holy Roman Empire is dissolved", w: 3 },
    { y: 1806, c: ["de"], t: "The Confederation of the Rhine is formed under French protection", w: 2 },
    { y: 1806, c: "*", t: "Napoleon orders the Continental System against British trade", w: 2 },
    { y: 1806, c: ["za"], t: "Britain occupies the Cape Colony", w: 1 },
    { y: 1806, c: ["ar"], t: "British troops seize Buenos Aires before being driven out", w: 2 },
    { y: 1806, c: ["nl"], t: "The Batavian Republic becomes the Kingdom of Holland", w: 1 },

    { y: 1807, c: ["gb"], t: "Britain abolishes the slave trade across its empire", w: 3 },
    { y: 1807, c: "*", t: "France, Russia and Prussia sign the Treaty of Tilsit", w: 3 },
    { y: 1807, c: ["pt"], t: "The Portuguese court flees to Brazil as French troops invade", w: 2 },
    { y: 1807, c: ["us"], t: "The Embargo Act halts American trade with Europe", w: 2 },
    { y: 1807, c: ["tr"], t: "Sultan Selim III is deposed in Constantinople", w: 1 },
    { y: 1807, c: ["de"], t: "Prussia begins sweeping reforms after its defeat", w: 1 },

    { y: 1808, c: ["es"], t: "The Peninsular War begins as Spain rises against Napoleon", w: 3 },
    { y: 1808, c: ["br"], t: "The Portuguese court arrives in Rio de Janeiro", w: 2 },
    { y: 1808, c: ["us"], t: "The United States bans the import of enslaved people", w: 3 },
    { y: 1808, c: ["ru"], t: "Russia invades Finland in the Finnish War", w: 1 },
    { y: 1808, c: ["tr"], t: "Mahmud II becomes Ottoman sultan", w: 1 },

    { y: 1809, c: "*", t: "Napoleon defeats Austria at the Battle of Wagram", w: 3 },
    { y: 1809, c: ["se"], t: "Sweden cedes Finland to Russia", w: 2 },
    { y: 1809, c: ["ec"], t: "Quito's leaders form a junta in an early independence revolt", w: 1 },
    { y: 1809, c: ["us"], t: "James Madison becomes president", w: 1 },
    { y: 1809, c: ["at"], t: "Metternich becomes Austria's foreign minister", w: 1 },

    // ---------------------------------------------------------------- 1810-1819
    { y: 1810, c: ["mx"], t: "The Mexican War of Independence begins with Hidalgo's call", w: 3 },
    { y: 1810, c: ["ar"], t: "The May Revolution ends Spanish rule in Buenos Aires", w: 3 },
    { y: 1810, c: ["co"], t: "Bogotá declares independence from Spain", w: 2 },
    { y: 1810, c: ["cl"], t: "Chile forms its first independence junta", w: 2 },
    { y: 1810, c: ["se"], t: "Sweden chooses Bernadotte as crown prince", w: 1 },
    { y: 1810, c: ["de"], t: "The University of Berlin is founded", w: 1 },

    { y: 1811, c: ["gb"], t: "The Prince of Wales becomes Regent during the king's illness", w: 1 },
    { y: 1811, c: ["ve"], t: "Venezuela declares independence from Spain", w: 2 },
    { y: 1811, c: ["py"], t: "Paraguay becomes independent", w: 2 },
    { y: 1811, c: "*", t: "Luddite protests destroy machinery in English textile towns", w: 1 },
    { y: 1811, c: ["eg"], t: "Muhammad Ali crushes the Mamluks in Cairo", w: 2 },

    { y: 1812, c: "*", t: "Napoleon invades Russia with a vast army", w: 4 },
    { y: 1812, c: ["us"], t: "The United States declares war on Britain", w: 3 },
    { y: 1812, c: ["es"], t: "A liberal constitution is proclaimed in Cádiz", w: 2 },
    { y: 1812, c: ["ru"], t: "The Battle of Borodino leaves Moscow open to Napoleon", w: 3 },
    { y: 1812, c: ["gb"], t: "Prime Minister Spencer Perceval is assassinated", w: 2 },

    { y: 1813, c: "*", t: "Napoleon is defeated at the Battle of Leipzig", w: 4 },
    { y: 1813, c: "*", t: "Jane Austen's Pride and Prejudice is published", w: 1 },
    { y: 1813, c: ["gb"], t: "The East India Company loses its trade monopoly", w: 1 },
    { y: 1813, c: ["ar"], t: "The Assembly of the Year XIII meets in Buenos Aires", w: 1 },
    { y: 1813, c: ["de"], t: "Prussia and its allies rise against Napoleon", w: 1 },

    { y: 1814, c: "*", t: "Napoleon abdicates and is exiled to Elba", w: 4 },
    { y: 1814, c: "*", t: "The Congress of Vienna opens to redraw Europe", w: 3 },
    { y: 1814, c: ["no"], t: "Norway adopts a constitution and enters union with Sweden", w: 2 },
    { y: 1814, c: ["us"], t: "British troops burn Washington", w: 2 },
    { y: 1814, c: ["dk"], t: "Denmark cedes Norway to Sweden", w: 1 },
    { y: 1814, c: ["gb"], t: "George Stephenson builds an early steam locomotive", w: 1 },

    { y: 1815, c: "*", t: "The Battle of Waterloo ends Napoleon's rule", w: 5 },
    { y: 1815, c: "*", t: "The Congress of Vienna redraws the map of Europe", w: 3 },
    { y: 1815, c: ["id"], t: "Mount Tambora erupts and buries villages on Sumbawa", w: 3 },
    { y: 1815, c: ["us"], t: "Andrew Jackson defeats the British at New Orleans", w: 2 },
    { y: 1815, c: ["fr"], t: "Napoleon returns for the Hundred Days before Waterloo", w: 3 },
    { y: 1815, c: ["nl"], t: "Belgium and Holland form the United Kingdom of the Netherlands", w: 1 },

    { y: 1816, c: ["ar"], t: "Argentina declares independence from Spain", w: 3 },
    { y: 1816, c: "*", t: "The Year Without a Summer causes crop failures in Europe and America", w: 2 },
    { y: 1816, c: ["us"], t: "The Second Bank of the United States is chartered", w: 1 },
    { y: 1816, c: ["za"], t: "Shaka becomes leader of the Zulu", w: 2 },
    { y: 1816, c: "*", t: "The Elgin Marbles arrive in London", w: 1 },

    { y: 1817, c: "*", t: "A cholera pandemic begins in India", w: 3 },
    { y: 1817, c: ["in"], t: "The Third Anglo-Maratha War begins", w: 2 },
    { y: 1817, c: ["us"], t: "The American Colonization Society is founded", w: 1 },
    { y: 1817, c: ["de"], t: "The Wartburg Festival fuels German nationalist feeling", w: 1 },
    { y: 1817, c: ["us"], t: "Mississippi becomes a state", w: 1 },

    { y: 1818, c: ["cl"], t: "Chile declares independence from Spain", w: 2 },
    { y: 1818, c: "*", t: "Mary Shelley's Frankenstein is published", w: 1 },
    { y: 1818, c: ["us"], t: "Britain and the United States agree on the 49th parallel", w: 1 },
    { y: 1818, c: ["za"], t: "The Zulu kingdom expands under Shaka", w: 1 },
    { y: 1818, c: ["in"], t: "The Third Anglo-Maratha War ends with British victory", w: 2 },

    { y: 1819, c: "*", t: "The Panic of 1819 brings the first major US financial crisis", w: 2 },
    { y: 1819, c: ["gb"], t: "Troops attack a reform meeting at Peterloo, killing several", w: 2 },
    { y: 1819, c: ["sg"], t: "Stamford Raffles founds a trading post in Singapore", w: 2 },
    { y: 1819, c: ["es"], t: "Spain cedes Florida to the United States", w: 1 },
    { y: 1819, c: ["co"], t: "The Congress of Angostura creates Gran Colombia", w: 2 },

    // ---------------------------------------------------------------- 1820-1829
    { y: 1820, c: "*", t: "Revolutions break out in Spain, Portugal and Italy", w: 3 },
    { y: 1820, c: ["es"], t: "A liberal revolution forces Ferdinand VII to accept a constitution", w: 3 },
    { y: 1820, c: ["pt"], t: "A liberal revolution begins in Porto", w: 2 },
    { y: 1820, c: ["it"], t: "Carbonari revolts erupt in Naples and Piedmont", w: 2 },
    { y: 1820, c: ["us"], t: "The Missouri Compromise limits slavery in new territories", w: 2 },
    { y: 1820, c: ["gb"], t: "George IV becomes king after a long regency", w: 1 },
    { y: 1820, c: ["za"], t: "British settlers arrive in the Cape Colony", w: 1 },
    { y: 1820, c: ["cn"], t: "The Jiaqing emperor dies and Daoguang takes the throne", w: 1 },

    { y: 1821, c: ["gr"], t: "The Greek War of Independence begins against Ottoman rule", w: 3 },
    { y: 1821, c: ["mx"], t: "Mexico wins independence from Spain", w: 3 },
    { y: 1821, c: ["pe"], t: "Peru declares independence", w: 2 },
    { y: 1821, c: "*", t: "Napoleon dies in exile on Saint Helena", w: 2 },
    { y: 1821, c: ["gt"], t: "Central America declares independence from Spain", w: 2 },

    { y: 1822, c: ["br"], t: "Brazil declares independence from Portugal", w: 3 },
    { y: 1822, c: "*", t: "The Congress of Verona meets to discuss revolutions in Europe", w: 1 },
    { y: 1822, c: ["gr"], t: "Ottoman forces massacre the population of Chios", w: 3 },
    { y: 1822, c: ["pt"], t: "A liberal constitution is adopted in Portugal", w: 1 },
    { y: 1822, c: ["fr"], t: "Champollion deciphers Egyptian hieroglyphs", w: 2 },
    { y: 1822, c: ["us"], t: "The United States recognizes the new Latin American republics", w: 1 },

    { y: 1823, c: "*", t: "The Monroe Doctrine warns Europe against new colonies in the Americas", w: 3 },
    { y: 1823, c: ["es"], t: "A French army restores absolute rule in Spain", w: 2 },
    { y: 1823, c: ["gt"], t: "Central America breaks from Mexico and forms a federation", w: 2 },
    { y: 1823, c: ["ie"], t: "Daniel O'Connell founds the Catholic Association", w: 2 },
    { y: 1823, c: ["gr"], t: "Greek revolutionaries adopt a new constitution", w: 1 },

    { y: 1824, c: "*", t: "Beethoven's Ninth Symphony is first performed in Vienna", w: 1 },
    { y: 1824, c: ["pe"], t: "The Battle of Ayacucho ends Spanish rule in South America", w: 3 },
    { y: 1824, c: ["mx"], t: "Mexico becomes a federal republic", w: 2 },
    { y: 1824, c: ["br"], t: "Brazil adopts its first constitution", w: 1 },
    { y: 1824, c: ["gt"], t: "The United Provinces of Central America adopt a constitution", w: 1 },

    { y: 1825, c: ["gb"], t: "The Stockton and Darlington Railway opens to the public", w: 3 },
    { y: 1825, c: ["ru"], t: "The Decembrist revolt breaks out in St Petersburg", w: 3 },
    { y: 1825, c: "*", t: "A financial panic in London spreads to Europe and Latin America", w: 2 },
    { y: 1825, c: ["us"], t: "The Erie Canal opens a route to the Great Lakes", w: 2 },
    { y: 1825, c: ["br"], t: "The Cisplatine War begins between Brazil and Argentina", w: 1 },

    { y: 1826, c: ["tr"], t: "Mahmud II destroys the Janissaries in the Auspicious Incident", w: 2 },
    { y: 1826, c: ["fr"], t: "The first permanent photograph is taken by Nicéphore Niépce", w: 2, a: 1 },
    { y: 1826, c: ["us"], t: "The first commercial railroad in the United States is chartered", w: 1 },
    { y: 1826, c: "*", t: "The Congress of Panama meets to discuss Latin American unity", w: 2 },

    { y: 1827, c: "*", t: "The Battle of Navarino destroys the Ottoman and Egyptian fleets", w: 3 },
    { y: 1827, c: "*", t: "Britain, France and Russia demand Greek autonomy from the Ottomans", w: 2 },
    { y: 1827, c: ["us"], t: "The Baltimore and Ohio Railroad is chartered", w: 1 },
    { y: 1827, c: ["at"], t: "Ludwig van Beethoven dies in Vienna", w: 1 },

    { y: 1828, c: "*", t: "The Treaty of Turkmenchay ends the Russo-Persian War", w: 2 },
    { y: 1828, c: ["ie"], t: "Daniel O'Connell wins a by-election but is barred as a Catholic", w: 2 },
    { y: 1828, c: ["us"], t: "The Tariff of Abominations provokes southern anger", w: 1 },
    { y: 1828, c: ["uy"], t: "Uruguay is created as a buffer state", w: 1 },
    { y: 1828, c: ["gb"], t: "The Duke of Wellington becomes prime minister", w: 1 },

    { y: 1829, c: ["gb"], t: "The Catholic Relief Act allows Catholics to sit in Parliament", w: 2 },
    { y: 1829, c: ["us"], t: "Andrew Jackson becomes president", w: 1 },
    { y: 1829, c: ["tr"], t: "The Treaty of Adrianople ends war between Russia and the Ottomans", w: 2 },
    { y: 1829, c: ["mx"], t: "Spain attempts to reconquer Mexico", w: 2 },
    { y: 1829, c: ["gb"], t: "Robert Peel creates the Metropolitan Police in London", w: 1 },

    // ---------------------------------------------------------------- 1830-1839
    { y: 1830, c: ["fr"], t: "The July Revolution overthrows King Charles X", w: 3 },
    { y: 1830, c: ["be"], t: "Belgium declares independence from the Netherlands", w: 3 },
    { y: 1830, c: "*", t: "A wave of revolutions spreads across Europe", w: 3 },
    { y: 1830, c: ["gb"], t: "The Liverpool and Manchester Railway opens with steam locomotives", w: 2 },
    { y: 1830, c: ["pl"], t: "The November Uprising begins in Poland", w: 3 },
    { y: 1830, c: ["us"], t: "The Indian Removal Act authorizes the removal of Native peoples", w: 2 },
    { y: 1830, c: ["gr"], t: "Greece is recognized as an independent kingdom", w: 2 },

    { y: 1831, c: "*", t: "A cholera pandemic reaches Europe from Asia", w: 3 },
    { y: 1831, c: ["pl"], t: "Russian forces crush the Polish uprising", w: 3 },
    { y: 1831, c: ["be"], t: "Leopold I becomes king of the Belgians", w: 1 },
    { y: 1831, c: ["br"], t: "Emperor Pedro I abdicates in favor of his young son", w: 2 },
    { y: 1831, c: ["us"], t: "Nat Turner leads a slave rebellion in Virginia", w: 2 },
    { y: 1831, c: ["gb"], t: "The British Association for the Advancement of Science meets", w: 1 },

    { y: 1832, c: ["gb"], t: "The Reform Act expands the British electorate", w: 3 },
    { y: 1832, c: "*", t: "Cholera kills thousands in European and American cities", w: 2 },
    { y: 1832, c: ["de"], t: "The Hambach Festival demands German unity and freedom", w: 2 },
    { y: 1832, c: ["us"], t: "South Carolina threatens to nullify federal tariffs", w: 1 },
    { y: 1832, c: ["gr"], t: "The Treaty of Constantinople confirms Greek independence", w: 2 },

    { y: 1833, c: ["gb"], t: "The Slavery Abolition Act ends slavery in most British colonies", w: 4 },
    { y: 1833, c: ["gb"], t: "The Factory Act limits the employment of children in textile mills", w: 2 },
    { y: 1833, c: ["es"], t: "The First Carlist War begins over the Spanish succession", w: 2 },
    { y: 1833, c: ["us"], t: "The American Anti-Slavery Society is founded", w: 1 },
    { y: 1833, c: "*", t: "The Treaty of Hünkâr İskelesi binds Russia and the Ottoman Empire", w: 1 },

    { y: 1834, c: ["de"], t: "The German states form the Zollverein customs union", w: 2 },
    { y: 1834, c: ["gb"], t: "The Poor Law Amendment Act reforms relief for the poor", w: 2 },
    { y: 1834, c: "*", t: "Slavery is abolished across most British colonies", w: 4 },
    { y: 1834, c: ["es"], t: "Spain abolishes the Inquisition", w: 1 },
    { y: 1834, c: ["gb"], t: "The Tolpuddle farm workers are sentenced to transportation", w: 1 },

    { y: 1835, c: ["mx"], t: "The Texas Revolution begins", w: 2 },
    { y: 1835, c: ["za"], t: "Boer settlers begin the Great Trek inland", w: 2 },
    { y: 1835, c: ["de"], t: "The first German steam railway opens between Nuremberg and Fürth", w: 1 },
    { y: 1835, c: ["us"], t: "The Second Seminole War begins in Florida", w: 1 },
    { y: 1835, c: ["gb"], t: "The Municipal Corporations Act reforms town government", w: 1 },
    { y: 1835, c: "*", t: "Halley's Comet returns and is observed around the world", w: 1 },

    { y: 1836, c: ["us"], t: "Texas declares independence from Mexico", w: 2 },
    { y: 1836, c: ["us"], t: "Mexican forces take the Alamo but are later beaten at San Jacinto", w: 3 },
    { y: 1836, c: ["ca"], t: "The first railway in Canada opens", w: 1 },
    { y: 1836, c: ["gb"], t: "The London and Greenwich Railway opens", w: 1 },
    { y: 1836, c: "*", t: "Charles Dickens' Pickwick Papers begins serial publication", w: 1 },

    { y: 1837, c: ["gb"], t: "Victoria becomes queen at the age of eighteen", w: 2 },
    { y: 1837, c: "*", t: "A financial panic in the United States begins a long depression", w: 2 },
    { y: 1837, c: ["gb"], t: "Cooke and Wheatstone patent an electric telegraph", w: 2 },
    { y: 1837, c: ["ca"], t: "Rebellions break out in Upper and Lower Canada", w: 2 },
    { y: 1837, c: ["us"], t: "Michigan becomes a state", w: 1 },

    { y: 1838, c: ["gb"], t: "The People's Charter sets out demands for democratic reform", w: 2 },
    { y: 1838, c: "*", t: "The steamship Great Western crosses the Atlantic under steam", w: 2 },
    { y: 1838, c: ["za"], t: "Boer settlers defeat Zulu forces at Blood River", w: 2 },
    { y: 1838, c: ["us"], t: "The Trail of Tears forces Cherokee people west", w: 2 },
    { y: 1838, c: ["ca"], t: "The Canadian rebellions are suppressed", w: 1 },

    { y: 1839, c: ["fr"], t: "The daguerreotype is unveiled in Paris", w: 2 },
    { y: 1839, c: ["cn"], t: "The First Opium War begins between Britain and China", w: 3 },
    { y: 1839, c: ["tr"], t: "The Tanzimat reforms begin in the Ottoman Empire", w: 2 },
    { y: 1839, c: ["gb"], t: "Parliament rejects the first Chartist petition", w: 1 },
    { y: 1839, c: "*", t: "The Treaty of London guarantees Belgian neutrality", w: 1 },

    // ---------------------------------------------------------------- 1840-1849
    { y: 1840, c: ["gb"], t: "The Penny Black becomes the first adhesive postage stamp", w: 1 },
    { y: 1840, c: ["nz"], t: "The Treaty of Waitangi is signed with Māori chiefs", w: 2 },
    { y: 1840, c: ["cn"], t: "British warships bombard Chinese ports in the Opium War", w: 2 },
    { y: 1840, c: ["fr"], t: "Napoleon's remains are returned to Paris", w: 1 },
    { y: 1840, c: "*", t: "Louis Agassiz argues that ice sheets once covered Europe", w: 1 },

    { y: 1841, c: ["cn"], t: "British forces capture Hong Kong", w: 2 },
    { y: 1841, c: ["us"], t: "The first wagon train sets out on the Oregon Trail", w: 1 },
    { y: 1841, c: ["us"], t: "President William Henry Harrison dies after one month in office", w: 1 },
    { y: 1841, c: "*", t: "Britain and China remain at war over the opium trade", w: 1 },

    { y: 1842, c: "*", t: "The First Opium War ends with China's defeat", w: 3 },
    { y: 1842, c: ["cn"], t: "The Treaty of Nanking opens five ports to foreign trade", w: 3 },
    { y: 1842, c: ["af"], t: "The British retreat from Kabul in the First Anglo-Afghan War", w: 2 },
    { y: 1842, c: ["gb"], t: "The Mines Act bans women and children from underground work", w: 2 },
    { y: 1842, c: ["us"], t: "The Webster-Ashburton Treaty settles the US-Canada border", w: 1 },

    { y: 1843, c: ["gb"], t: "The Theatre Regulation Act ends London's patent theatre monopoly", w: 1 },
    { y: 1843, c: ["ie"], t: "Daniel O'Connell's repeal meeting at Clontarf is banned", w: 2 },
    { y: 1843, c: ["cn"], t: "The Treaty of the Bogue supplements the Nanking settlement", w: 1 },
    { y: 1843, c: ["gb"], t: "The Rebecca Riots break out against toll gates in Wales", w: 1 },
    { y: 1843, c: "*", t: "The Opium War settlement opens more Chinese ports to trade", w: 2 },

    { y: 1844, c: ["us"], t: "Samuel Morse sends the first long-distance telegraph message", w: 2 },
    { y: 1844, c: ["gb"], t: "The Factory Act limits hours for women and children", w: 1 },
    { y: 1844, c: ["gb"], t: "The Young Men's Christian Association is founded in London", w: 1 },
    { y: 1844, c: "*", t: "Several powers sign trade treaties with China after the war", w: 2 },

    { y: 1845, c: ["ie"], t: "The Great Famine begins as potato blight strikes Ireland", w: 4 },
    { y: 1845, c: ["us"], t: "Texas joins the United States", w: 2 },
    { y: 1845, c: ["in"], t: "The First Anglo-Sikh War begins", w: 2 },
    { y: 1845, c: "*", t: "A potato blight spreads across northern Europe", w: 2 },

    { y: 1846, c: ["us"], t: "The Mexican-American War begins", w: 3 },
    { y: 1846, c: ["us"], t: "The Oregon Treaty sets the border with Britain at the 49th parallel", w: 1 },
    { y: 1846, c: ["gb"], t: "The Corn Laws are repealed", w: 2 },
    { y: 1846, c: ["ie"], t: "Famine deaths mount as the Irish harvest fails again", w: 3 },
    { y: 1846, c: "*", t: "The potato blight destroys harvests across Europe", w: 3 },

    { y: 1847, c: "*", t: "A financial panic hits Britain and Europe", w: 2 },
    { y: 1847, c: ["ie"], t: "The Great Famine continues as thousands emigrate", w: 3 },
    { y: 1847, c: ["ch"], t: "The Sonderbund War ends in a quick federal victory", w: 1 },
    { y: 1847, c: ["gb"], t: "The Ten Hours Act limits the working day in textile mills", w: 2 },

    { y: 1848, c: "*", t: "Revolutions spread across Europe", w: 5 },
    { y: 1848, c: ["us"], t: "Gold is discovered in California", w: 3 },
    { y: 1848, c: ["us"], t: "The Treaty of Guadalupe Hidalgo ends the Mexican-American War", w: 2 },
    { y: 1848, c: ["fr"], t: "The February Revolution creates the Second Republic", w: 3 },
    { y: 1848, c: ["de"], t: "The Frankfurt Parliament meets to draft a German constitution", w: 3 },
    { y: 1848, c: ["it"], t: "The First Italian War of Independence begins", w: 2 },
    { y: 1848, c: "*", t: "The Communist Manifesto is published", w: 2 },

    { y: 1849, c: "*", t: "Cholera sweeps through Europe and North America", w: 2 },
    { y: 1849, c: ["hu"], t: "Russian and Austrian forces crush the Hungarian revolution", w: 2 },
    { y: 1849, c: ["us"], t: "The California Gold Rush draws tens of thousands of migrants", w: 2 },
    { y: 1849, c: ["de"], t: "The Frankfurt Parliament collapses", w: 2 },
    { y: 1849, c: ["in"], t: "The Second Anglo-Sikh War ends and Punjab is annexed", w: 2 },
    { y: 1849, c: ["it"], t: "The Roman Republic falls to French troops", w: 2 },

    // ---------------------------------------------------------------- 1850-1859
    { y: 1850, c: "*", t: "The Taiping Rebellion begins in southern China", w: 3, a: 1 },
    { y: 1850, c: ["us"], t: "The Fugitive Slave Act strengthens slaveholders' claims", w: 2 },
    { y: 1850, c: ["us"], t: "California becomes a state", w: 1 },
    { y: 1850, c: "*", t: "Migrants from around the world rush to California's gold fields", w: 2 },

    { y: 1851, c: "*", t: "The Great Exhibition opens in London's Crystal Palace", w: 2 },
    { y: 1851, c: ["gb"], t: "The Great Exhibition draws millions of visitors", w: 1 },
    { y: 1851, c: ["au"], t: "Gold is discovered in Australia", w: 2 },
    { y: 1851, c: ["fr"], t: "Louis-Napoleon seizes power in a coup", w: 3 },
    { y: 1851, c: ["cn"], t: "The Taiping Rebellion spreads across southern China", w: 2 },

    { y: 1852, c: ["fr"], t: "Louis-Napoleon becomes Emperor Napoleon III", w: 3 },
    { y: 1852, c: ["us"], t: "Uncle Tom's Cabin is published", w: 2 },
    { y: 1852, c: ["cn"], t: "Taiping rebels advance across southern China", w: 2 },
    { y: 1852, c: "*", t: "A new cholera pandemic spreads from India", w: 2 },

    { y: 1853, c: "*", t: "The Crimean War begins between Russia and the Ottoman Empire", w: 3 },
    { y: 1853, c: ["jp"], t: "Commodore Perry's fleet arrives in Japan", w: 3 },
    { y: 1853, c: ["in"], t: "The first passenger railway in India opens", w: 1 },
    { y: 1853, c: ["us"], t: "The Gadsden Purchase adds land to the US southwest", w: 1 },
    { y: 1853, c: ["ru"], t: "Russia occupies Ottoman territory in the Danubian principalities", w: 2 },

    { y: 1854, c: "*", t: "John Snow traces a London cholera outbreak to a water pump", w: 2 },
    { y: 1854, c: ["us"], t: "The Kansas-Nebraska Act reopens the slavery question", w: 2 },
    { y: 1854, c: "*", t: "Britain and France join the Crimean War against Russia", w: 3 },
    { y: 1854, c: ["jp"], t: "Japan signs a trade treaty with the United States", w: 2 },

    { y: 1855, c: ["ru"], t: "Tsar Nicholas I dies and Alexander II takes the throne", w: 2 },
    { y: 1855, c: "*", t: "The siege of Sevastopol drags on through the Crimean War", w: 2 },
    { y: 1855, c: "*", t: "Russian forces withdraw from Sevastopol", w: 2 },
    { y: 1855, c: ["fr"], t: "Paris hosts a world's fair, the Exposition Universelle", w: 1 },

    { y: 1856, c: "*", t: "The Treaty of Paris ends the Crimean War", w: 2 },
    { y: 1856, c: ["cn"], t: "The Second Opium War begins", w: 2 },
    { y: 1856, c: ["ru"], t: "Russia loses the right to keep a fleet in the Black Sea", w: 2 },
    { y: 1856, c: ["us"], t: "The Republican Party holds its first national convention", w: 1 },

    { y: 1857, c: "*", t: "The Indian Rebellion against British rule begins", w: 3 },
    { y: 1857, c: "*", t: "A financial panic in the United States spreads to Europe", w: 2 },
    { y: 1857, c: ["us"], t: "The Dred Scott decision denies citizenship to enslaved people", w: 3 },
    { y: 1857, c: ["in"], t: "The rebellion spreads across northern India", w: 3 },

    { y: 1858, c: "*", t: "The British Crown takes direct control of India", w: 3 },
    { y: 1858, c: ["cn"], t: "The Treaty of Tianjin opens more ports and legalizes opium", w: 2 },
    { y: 1858, c: ["in"], t: "The Indian Rebellion is largely crushed", w: 2 },
    { y: 1858, c: "*", t: "A telegraph cable briefly links Europe and North America", w: 2 },

    { y: 1859, c: "*", t: "Charles Darwin publishes On the Origin of Species", w: 3 },
    { y: 1859, c: ["it"], t: "The Second Italian War of Independence is fought", w: 3 },
    { y: 1859, c: ["us"], t: "The first oil well is drilled in Pennsylvania", w: 2 },
    { y: 1859, c: ["us"], t: "John Brown raids the federal arsenal at Harpers Ferry", w: 2 },

    // ---------------------------------------------------------------- 1860-1869
    { y: 1860, c: "*", t: "The Second Opium War ends with China forced to open more ports", w: 3 },
    { y: 1860, c: ["cn"], t: "The Treaty of Peking cedes Kowloon to Britain", w: 2 },
    { y: 1860, c: ["us"], t: "Abraham Lincoln is elected president", w: 3 },
    { y: 1860, c: ["us"], t: "South Carolina secedes from the Union", w: 3 },
    { y: 1860, c: ["it"], t: "Garibaldi's volunteers land in Sicily", w: 2 },

    { y: 1861, c: ["us"], t: "The American Civil War begins at Fort Sumter", w: 4 },
    { y: 1861, c: ["ru"], t: "The emancipation of the serfs begins in Russia", w: 3 },
    { y: 1861, c: ["it"], t: "Italy is unified under King Victor Emmanuel II", w: 3 },
    { y: 1861, c: ["mx"], t: "European powers intervene in Mexico over unpaid debts", w: 2 },
    { y: 1861, c: "*", t: "The American Civil War interrupts cotton supplies to Europe", w: 2, a: 1 },

    { y: 1862, c: ["us"], t: "The Homestead Act grants land to western settlers", w: 2 },
    { y: 1862, c: ["us"], t: "The Battle of Antietam ends Lee's invasion of the North", w: 3 },
    { y: 1862, c: ["de"], t: "Bismarck becomes prime minister of Prussia", w: 2 },
    { y: 1862, c: "*", t: "The Taiping Rebellion devastates central China", w: 2 },

    { y: 1863, c: ["us"], t: "The Emancipation Proclamation takes effect", w: 4 },
    { y: 1863, c: ["us"], t: "The Battle of Gettysburg turns the war toward the Union", w: 3 },
    { y: 1863, c: ["gb"], t: "The world's first underground railway opens in London", w: 2 },
    { y: 1863, c: ["ch"], t: "The International Red Cross is founded in Geneva", w: 2 },
    { y: 1863, c: ["pl"], t: "The January Uprising begins in Russian Poland", w: 2 },

    { y: 1864, c: "*", t: "The First International is founded in London", w: 2 },
    { y: 1864, c: "*", t: "The Geneva Convention sets rules for wartime medical care", w: 2 },
    { y: 1864, c: ["dk"], t: "Denmark loses Schleswig and Holstein to Prussia and Austria", w: 2 },
    { y: 1864, c: ["us"], t: "Sherman's march to the sea cuts through Georgia", w: 2 },

    { y: 1865, c: "*", t: "The American Civil War ends with the Union preserved", w: 4 },
    { y: 1865, c: ["us"], t: "President Abraham Lincoln is assassinated", w: 3 },
    { y: 1865, c: ["us"], t: "The Thirteenth Amendment abolishes slavery", w: 4 },
    { y: 1865, c: ["br"], t: "The Paraguayan War begins", w: 2 },

    { y: 1866, c: "*", t: "Cholera spreads through Europe and North America", w: 2 },
    { y: 1866, c: "*", t: "The Austro-Prussian War ends Austrian leadership in Germany", w: 3 },
    { y: 1866, c: "*", t: "A financial panic in London spreads across Europe", w: 2 },
    { y: 1866, c: ["it"], t: "Italy gains Venetia after the war with Austria", w: 2 },
    { y: 1866, c: "*", t: "The transatlantic telegraph cable is completed", w: 2 },

    { y: 1867, c: ["ca"], t: "Canada becomes a self-governing dominion", w: 2 },
    { y: 1867, c: "*", t: "The Austro-Hungarian Compromise creates a dual monarchy", w: 2 },
    { y: 1867, c: ["us"], t: "The United States buys Alaska from Russia", w: 1 },
    { y: 1867, c: ["gb"], t: "The Second Reform Act enlarges the British electorate", w: 2 },
    { y: 1867, c: ["ie"], t: "The Fenian Rising fails in Ireland", w: 1 },
    { y: 1867, c: ["mx"], t: "French troops withdraw from Mexico", w: 1 },

    { y: 1868, c: ["jp"], t: "The Meiji Restoration ends Tokugawa rule", w: 4 },
    { y: 1868, c: ["es"], t: "The Glorious Revolution deposes Queen Isabella II", w: 2 },
    { y: 1868, c: ["us"], t: "President Andrew Johnson is impeached by the House", w: 1 },
    { y: 1868, c: "*", t: "World trade grows as steamships and railways expand", w: 1, a: 1 },

    { y: 1869, c: ["us"], t: "The first transcontinental railroad is completed", w: 2 },
    { y: 1869, c: "*", t: "The Suez Canal opens a shortcut between Europe and Asia", w: 2 },
    { y: 1869, c: ["ru"], t: "Tolstoy's War and Peace is published", w: 1 },
    { y: 1869, c: ["ie"], t: "The Irish Church is disestablished", w: 2 },

    // ---------------------------------------------------------------- 1870-1879
    { y: 1870, c: "*", t: "The Franco-Prussian War begins", w: 4 },
    { y: 1870, c: ["fr"], t: "Prussian forces besiege Paris", w: 3 },
    { y: 1870, c: ["it"], t: "Italian troops enter Rome and end papal rule", w: 2 },
    { y: 1870, c: ["ca"], t: "The Red River Rebellion ends with the creation of Manitoba", w: 1 },

    { y: 1871, c: ["de"], t: "The German Empire is proclaimed at Versailles", w: 4 },
    { y: 1871, c: ["fr"], t: "The Paris Commune takes power and is crushed", w: 3 },
    { y: 1871, c: ["us"], t: "The Great Chicago Fire destroys much of the city", w: 2 },
    { y: 1871, c: ["gb"], t: "The Trade Union Act gives unions legal protection", w: 1 },

    { y: 1872, c: "*", t: "Yellowstone becomes the world's first national park", w: 1 },
    { y: 1872, c: ["us"], t: "Susan B. Anthony is arrested for voting", w: 1 },
    { y: 1872, c: ["jp"], t: "The first railway in Japan opens", w: 1 },
    { y: 1872, c: ["gb"], t: "The Ballot Act introduces secret voting", w: 2 },

    { y: 1873, c: "*", t: "The Panic of 1873 begins a long worldwide depression", w: 3 },
    { y: 1873, c: ["es"], t: "The First Spanish Republic is proclaimed", w: 2 },
    { y: 1873, c: ["fr"], t: "France pays off its war debt to Germany early", w: 1 },
    { y: 1873, c: "*", t: "The Long Depression drives down prices and wages", w: 1, a: 1 },

    { y: 1874, c: "*", t: "The Universal Postal Union is founded in Bern", w: 2 },
    { y: 1874, c: ["fr"], t: "Impressionist artists hold their first exhibition in Paris", w: 1 },
    { y: 1874, c: ["gb"], t: "The Factory Act limits the working day to ten hours", w: 1 },
    { y: 1874, c: ["es"], t: "The monarchy is restored under Alfonso XII", w: 2 },

    { y: 1875, c: ["fr"], t: "The Third Republic adopts a permanent constitution", w: 2 },
    { y: 1875, c: ["gb"], t: "The Public Health Act consolidates sanitation law", w: 1 },
    { y: 1875, c: ["gb"], t: "Britain buys the Suez Canal shares from Egypt", w: 2 },
    { y: 1875, c: ["us"], t: "The first Kentucky Derby is run", w: 1 },

    { y: 1876, c: ["us"], t: "Alexander Graham Bell patents the telephone", w: 2 },
    { y: 1876, c: ["gb"], t: "Victoria is proclaimed Empress of India", w: 2 },
    { y: 1876, c: ["us"], t: "The Battle of the Little Bighorn is fought", w: 2 },
    { y: 1876, c: ["tr"], t: "The Ottoman Empire adopts its first constitution", w: 2 },

    { y: 1877, c: ["us"], t: "Thomas Edison invents the phonograph", w: 2 },
    { y: 1877, c: ["ru"], t: "The Russo-Turkish War begins", w: 3 },
    { y: 1877, c: ["tr"], t: "Russian forces advance into Ottoman territory", w: 2 },
    { y: 1877, c: ["jp"], t: "The Satsuma Rebellion breaks out", w: 2 },
    { y: 1877, c: ["us"], t: "The Great Railroad Strike halts trains across the country", w: 2 },

    { y: 1878, c: "*", t: "The Treaty of Berlin redraws the Balkans", w: 2 },
    { y: 1878, c: ["af"], t: "The Second Anglo-Afghan War begins", w: 1 },
    { y: 1878, c: ["gb"], t: "Britain takes control of Cyprus", w: 1 },
    { y: 1878, c: ["ru"], t: "Russia gains territory in the Caucasus", w: 1 },

    { y: 1879, c: ["us"], t: "Thomas Edison demonstrates a practical light bulb", w: 2 },
    { y: 1879, c: ["za"], t: "The Anglo-Zulu War begins", w: 2 },
    { y: 1879, c: ["ie"], t: "The Irish Land War begins", w: 2 },
    { y: 1879, c: ["de"], t: "Germany adopts protective tariffs and abandons free trade", w: 1 },

    // ---------------------------------------------------------------- 1880-1889
    { y: 1880, c: ["gb"], t: "School becomes compulsory in England and Wales", w: 2 },
    { y: 1880, c: ["ie"], t: "The Irish Land League campaigns for tenant rights", w: 2 },
    { y: 1880, c: ["au"], t: "Melbourne hosts an international exhibition", w: 1 },
    { y: 1880, c: ["us"], t: "The 1880 census records fifty million Americans", w: 1 },

    { y: 1881, c: "*", t: "A wave of pogroms drives Jews from the Russian Empire", w: 3 },
    { y: 1881, c: ["ru"], t: "Tsar Alexander II is assassinated", w: 2 },
    { y: 1881, c: ["us"], t: "President James Garfield is assassinated", w: 2 },
    { y: 1881, c: ["tn"], t: "French troops occupy Tunisia", w: 1 },

    { y: 1882, c: ["eg"], t: "Britain occupies Egypt", w: 2 },
    { y: 1882, c: ["de"], t: "Germany, Austria-Hungary and Italy form the Triple Alliance", w: 3 },
    { y: 1882, c: ["us"], t: "The Chinese Exclusion Act restricts immigration", w: 2 },
    { y: 1882, c: "*", t: "European powers expand their colonial claims in Africa and Asia", w: 1, a: 1 },

    { y: 1883, c: ["id"], t: "Krakatoa erupts and its tsunami kills tens of thousands", w: 2 },
    { y: 1883, c: ["us"], t: "The Brooklyn Bridge opens", w: 1 },
    { y: 1883, c: "*", t: "The Orient Express begins service between Paris and Constantinople", w: 1 },
    { y: 1883, c: ["de"], t: "Germany introduces sickness insurance for workers", w: 2 },

    { y: 1884, c: "*", t: "The Berlin Conference begins to divide Africa", w: 3 },
    { y: 1884, c: ["gb"], t: "The Fabian Society is founded in London", w: 1 },
    { y: 1884, c: ["fr"], t: "France legalizes trade unions", w: 1 },
    { y: 1884, c: ["us"], t: "The Washington Monument is completed", w: 1 },

    { y: 1885, c: ["in"], t: "The Indian National Congress is founded", w: 2 },
    { y: 1885, c: ["ca"], t: "The last spike completes the Canadian Pacific Railway", w: 2 },
    { y: 1885, c: "*", t: "The Berlin Conference sets rules for the partition of Africa", w: 2 },
    { y: 1885, c: ["cn"], t: "The Sino-French War ends with a treaty", w: 1, a: 1 },

    { y: 1886, c: ["de"], t: "Karl Benz builds the first practical automobile", w: 2 },
    { y: 1886, c: ["za"], t: "Gold is discovered in the Witwatersrand", w: 2 },
    { y: 1886, c: ["us"], t: "The Statue of Liberty is dedicated", w: 1 },
    { y: 1886, c: ["us"], t: "The Haymarket affair leads to a crackdown on labor", w: 2 },

    { y: 1887, c: ["us"], t: "The Dawes Act divides Native American lands into private plots", w: 2 },
    { y: 1887, c: ["us"], t: "The Interstate Commerce Act regulates the railroads", w: 2 },
    { y: 1887, c: "*", t: "The great powers expand their empires across Africa and Asia", w: 1, a: 1 },
    { y: 1887, c: ["gb"], t: "Queen Victoria celebrates her Golden Jubilee", w: 1 },

    { y: 1888, c: ["br"], t: "Brazil abolishes slavery", w: 3 },
    { y: 1888, c: ["gb"], t: "The Matchgirls' strike wins better conditions in London", w: 1 },
    { y: 1888, c: ["de"], t: "Kaiser Wilhelm II takes the throne", w: 2 },
    { y: 1888, c: "*", t: "Steam shipping and telegraph lines knit world markets closer", w: 1, a: 1 },

    { y: 1889, c: "*", t: "The Eiffel Tower opens at the Paris Exposition", w: 1 },
    { y: 1889, c: ["fr"], t: "The Paris Exposition celebrates the revolution's centenary", w: 2 },
    { y: 1889, c: ["br"], t: "Brazil becomes a republic", w: 2 },
    { y: 1889, c: "*", t: "The Second International is founded in Paris", w: 2 },
    { y: 1889, c: ["jp"], t: "Japan adopts the Meiji Constitution", w: 2 },

    // ---------------------------------------------------------------- 1890-1899
    { y: 1890, c: ["de"], t: "Bismarck is dismissed by Kaiser Wilhelm II", w: 2 },
    { y: 1890, c: ["us"], t: "The Battle of Wounded Knee ends the Indian Wars", w: 2 },
    { y: 1890, c: ["us"], t: "The Sherman Antitrust Act targets monopolies", w: 2 },
    { y: 1890, c: "*", t: "The Brussels Conference agrees to act against the slave trade", w: 2 },

    { y: 1891, c: ["ru"], t: "The Trans-Siberian Railway begins construction", w: 2 },
    { y: 1891, c: ["us"], t: "Basketball is invented in Massachusetts", w: 1 },
    { y: 1891, c: ["ie"], t: "Charles Stewart Parnell dies", w: 1 },
    { y: 1891, c: "*", t: "The great powers compete for influence in Asia and Africa", w: 1, a: 1 },

    { y: 1892, c: ["us"], t: "Ellis Island opens as an immigration station", w: 1 },
    { y: 1892, c: ["us"], t: "The Homestead Strike turns violent", w: 2 },
    { y: 1892, c: ["fr"], t: "A financial scandal surrounds the Panama Canal company", w: 2 },
    { y: 1892, c: ["gb"], t: "Gladstone becomes prime minister for the fourth time", w: 1 },

    { y: 1893, c: "*", t: "The Panic of 1893 triggers a deep depression", w: 3 },
    { y: 1893, c: ["nz"], t: "New Zealand becomes the first country to give women the vote", w: 2 },
    { y: 1893, c: ["us"], t: "The World's Columbian Exposition opens in Chicago", w: 1 },
    { y: 1893, c: ["gb"], t: "The Independent Labour Party is founded", w: 2 },

    { y: 1894, c: ["jp"], t: "The First Sino-Japanese War begins", w: 3 },
    { y: 1894, c: ["cn"], t: "China's navy is defeated by Japan", w: 2 },
    { y: 1894, c: ["fr"], t: "The Dreyfus Affair begins", w: 2 },
    { y: 1894, c: ["us"], t: "The Pullman Strike halts rail traffic", w: 2 },

    { y: 1895, c: "*", t: "The Lumière brothers hold the first public film screening", w: 2 },
    { y: 1895, c: "*", t: "Marconi sends the first wireless signals", w: 2 },
    { y: 1895, c: ["jp"], t: "Japan defeats China and gains Taiwan", w: 3 },
    { y: 1895, c: ["cn"], t: "The Treaty of Shimonoseki ends the war with Japan", w: 2 },
    { y: 1895, c: ["cu"], t: "The Cuban War of Independence begins", w: 2 },

    { y: 1896, c: "*", t: "The first modern Olympic Games are held in Athens", w: 1 },
    { y: 1896, c: "*", t: "Gold is discovered in the Klondike and a rush begins", w: 2 },
    { y: 1896, c: ["us"], t: "The Supreme Court upholds segregation in Plessy v. Ferguson", w: 2 },
    { y: 1896, c: ["et"], t: "Ethiopia defeats an Italian army at Adwa", w: 3 },

    { y: 1897, c: ["gr"], t: "The Greco-Turkish War is fought over Crete", w: 2 },
    { y: 1897, c: ["gb"], t: "The Workmen's Compensation Act covers industrial accidents", w: 1 },
    { y: 1897, c: ["us"], t: "The Klondike gold rush draws thousands north", w: 2 },
    { y: 1897, c: "*", t: "European powers seek concessions and ports in China", w: 2 },

    { y: 1898, c: "*", t: "The Spanish-American War begins", w: 3 },
    { y: 1898, c: ["us"], t: "The United States annexes Hawaii", w: 2 },
    { y: 1898, c: ["cn"], t: "The Hundred Days' Reform attempts rapid modernization", w: 2 },
    { y: 1898, c: ["de"], t: "Germany begins a naval arms race with Britain", w: 2 },

    { y: 1899, c: "*", t: "The Second Boer War begins", w: 3 },
    { y: 1899, c: "*", t: "The first Peace Conference at The Hague meets", w: 2 },
    { y: 1899, c: ["cn"], t: "The Boxer Rebellion begins in northern China", w: 2, a: 1 },
    { y: 1899, c: ["us"], t: "The Open Door policy claims equal trade access in China", w: 1 },

    // ---------------------------------------------------------------- 1980-1989
    { y: 1980, c: "*", t: "The Iran-Iraq War begins", w: 3 },
    { y: 1980, c: "*", t: "Smallpox is declared eradicated", w: 2 },
    { y: 1980, c: ["us"], t: "Mount St. Helens erupts in Washington state", w: 2 },
    { y: 1980, c: ["pl"], t: "The Solidarity trade union is founded", w: 2 },
    { y: 1980, c: ["cn"], t: "China begins its one-child policy", w: 2 },
    { y: 1980, c: ["zw"], t: "Zimbabwe becomes independent", w: 2 },

    { y: 1981, c: "*", t: "The first space shuttle mission launches", w: 2 },
    { y: 1981, c: "*", t: "AIDS is first reported in the United States", w: 2 },
    { y: 1981, c: ["us"], t: "Ronald Reagan becomes president as Iran releases the hostages", w: 2 },
    { y: 1981, c: ["eg"], t: "President Anwar Sadat is assassinated", w: 2 },
    { y: 1981, c: ["pl"], t: "Martial law is declared in Poland", w: 3 },
    { y: 1981, c: ["gb"], t: "Prince Charles marries Lady Diana Spencer", w: 1 },
    { y: 1981, c: ["us"], t: "The IBM PC is launched", w: 1 },

    { y: 1982, c: "*", t: "The Falklands War is fought between Britain and Argentina", w: 3 },
    { y: 1982, c: ["ar"], t: "Argentina seizes the Falkland Islands", w: 2 },
    { y: 1982, c: ["gb"], t: "Britain retakes the Falkland Islands", w: 2 },
    { y: 1982, c: ["il"], t: "Israel invades Lebanon", w: 2 },
    { y: 1982, c: ["cn"], t: "China's population reaches one billion", w: 1 },
    { y: 1982, c: "*", t: "The first compact disc players go on sale", w: 1 },

    { y: 1983, c: "*", t: "The Soviet Union shoots down a Korean airliner", w: 2 },
    { y: 1983, c: ["us"], t: "The United States invades Grenada", w: 1 },
    { y: 1983, c: "*", t: "The internet adopts the TCP/IP protocol", w: 2 },
    { y: 1983, c: "*", t: "The first commercial mobile phone network opens in the US", w: 1 },
    { y: 1983, c: ["br"], t: "Brazil's military government begins a slow opening", w: 1 },

    { y: 1984, c: "*", t: "The Bhopal gas disaster kills thousands in India", w: 3 },
    { y: 1984, c: ["in"], t: "Indira Gandhi is assassinated", w: 2 },
    { y: 1984, c: "*", t: "A famine strikes Ethiopia", w: 3 },
    { y: 1984, c: ["gb"], t: "The miners' strike begins", w: 2 },
    { y: 1984, c: "*", t: "The Apple Macintosh is launched", w: 1 },
    { y: 1984, c: "*", t: "The Soviet Union boycotts the Los Angeles Olympics", w: 1 },

    { y: 1985, c: "*", t: "Mikhail Gorbachev becomes leader of the Soviet Union", w: 3 },
    { y: 1985, c: ["ru"], t: "Gorbachev begins the perestroika reforms", w: 2 },
    { y: 1985, c: "*", t: "The Live Aid concerts raise money for famine relief", w: 1 },
    { y: 1985, c: "*", t: "The wreck of the Titanic is located", w: 1 },
    { y: 1985, c: ["mx"], t: "A major earthquake strikes Mexico City", w: 2 },
    { y: 1985, c: "*", t: "A treaty to protect the ozone layer is signed", w: 2 },

    { y: 1986, c: "*", t: "The Chernobyl nuclear disaster spreads radiation across Europe", w: 4 },
    { y: 1986, c: "*", t: "The space shuttle Challenger explodes after launch", w: 2 },
    { y: 1986, c: ["ph"], t: "The People Power revolution ends Marcos's rule", w: 2 },
    { y: 1986, c: ["za"], t: "A state of emergency is declared", w: 2 },
    { y: 1986, c: "*", t: "The Soviet Union launches the Mir space station", w: 1 },

    { y: 1987, c: "*", t: "The INF Treaty eliminates a class of nuclear missiles", w: 3 },
    { y: 1987, c: "*", t: "A stock market crash strikes on Black Monday", w: 2 },
    { y: 1987, c: "*", t: "The Montreal Protocol protects the ozone layer", w: 2 },
    { y: 1987, c: "*", t: "The world's population reaches five billion", w: 1 },
    { y: 1987, c: ["cn"], t: "Protests for reform spread in Chinese cities", w: 1, a: 1 },

    { y: 1988, c: "*", t: "A ceasefire ends the Iran-Iraq War", w: 2 },
    { y: 1988, c: "*", t: "The Soviet Union begins withdrawing from Afghanistan", w: 2 },
    { y: 1988, c: "*", t: "The Olympic Games open in Seoul", w: 1 },
    { y: 1988, c: "*", t: "The Lockerbie bombing kills 270 people", w: 2 },
    { y: 1988, c: "*", t: "The first World AIDS Day is marked", w: 1 },

    { y: 1989, c: "*", t: "The Berlin Wall falls", w: 5 },
    { y: 1989, c: "*", t: "Troops clear Tiananmen Square in Beijing", w: 3 },
    { y: 1989, c: "*", t: "The Exxon Valdez runs aground in Alaska", w: 1 },
    { y: 1989, c: "*", t: "The World Wide Web is invented at CERN", w: 2 },
    { y: 1989, c: ["ro"], t: "The Romanian revolution overthrows Ceaușescu", w: 3 },
    { y: 1989, c: "*", t: "Hungary opens its border with Austria", w: 2 },

  ];

  // Las entradas llevan el pais en minusculas y "*" para lo mundial.
  window.FL_HISTORY_NEWS = EVENTS;
})();

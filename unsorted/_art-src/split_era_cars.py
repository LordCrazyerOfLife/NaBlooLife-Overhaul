"""Cut the three era car sheets into unique car sprites for cars.js.

Run from the project root:  python -I _art-src/split_era_cars.py
Sources live in _art-src/grids/. Output goes to cars/<slug>.png.
Each sheet is a regular grid: 4x5 for the first two and 6x7 for 1950-2000.
"""
import json, os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from split_grids2 import cutout, fit, cells, pad

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, '_art-src', 'grids')

# slug, make, model, type, price (2026 dollars), from, to
CARS = {
    '1800s cars.png': (4, 5, [
        ('benz-1886-patent-motorwagen', 'Benz', 'Patent-Motorwagen', 'convertible', 30000, 1886, 1894),
        ('duryea-1893-motor-wagon', 'Duryea', 'Motor Wagon', 'convertible', 18000, 1893, 1896),
        ('peugeot-1891-type-3', 'Peugeot', 'Type 3', 'convertible', 22000, 1891, 1894),
        ('panhard-1891-levassor', 'Panhard', 'et Levassor', 'convertible', 24000, 1891, 1895),
        ('oldsmobile-1901-runabout', 'Oldsmobile', 'Runabout', 'convertible', 24000, 1901, 1907),
        ('ford-1896-quadricycle', 'Ford', 'Quadricycle', 'convertible', 12000, 1896, 1900),
        ('cadillac-1903-runabout', 'Cadillac', 'Runabout', 'convertible', 27000, 1903, 1908),
        ('winton-1898-motor-carriage', 'Winton', 'Motor Carriage', 'convertible', 26000, 1898, 1902),
        ('ford-1908-model-t-touring', 'Ford', 'Model T Touring', 'convertible', 29000, 1908, 1927),
        ('buick-1908-model-10', 'Buick', 'Model 10', 'convertible', 20000, 1908, 1910),
        ('maxwell-1909-model-25', 'Maxwell', 'Model 25', 'convertible', 18000, 1909, 1913),
        ('chalmers-1910-model-30', 'Chalmers', 'Model 30', 'convertible', 22000, 1910, 1914),
        ('hudson-1913-model-33', 'Hudson', 'Model 33', 'sedan', 24000, 1913, 1916),
        ('dodge-1914-model-30-touring', 'Dodge', 'Model 30 Touring', 'convertible', 25000, 1914, 1922),
        ('chevrolet-1915-series-490-touring', 'Chevrolet', 'Series 490 Touring', 'convertible', 15000, 1915, 1922),
        ('oakland-1916-model-6', 'Oakland', 'Model 6', 'sedan', 21000, 1916, 1919),
        ('cadillac-1917-type-57', 'Cadillac', 'Type 57', 'sedan', 35000, 1917, 1920),
        ('stutz-1912-bearcat-roadster', 'Stutz', 'Bearcat Roadster', 'convertible', 65000, 1912, 1925),
        ('mercer-1911-raceabout', 'Mercer', 'Raceabout', 'convertible', 40000, 1911, 1915),
        ('packard-1916-twin-six', 'Packard', 'Twin Six', 'sedan', 50000, 1916, 1923),
    ]),
    '1900-1950s.png': (4, 5, [
        ('ford-1908-model-t-runabout', 'Ford', 'Model T Runabout', 'convertible', 28000, 1908, 1927),
        ('stutz-1912-bearcat-speedster', 'Stutz', 'Bearcat Speedster', 'convertible', 65000, 1912, 1925),
        ('dodge-1915-brothers-touring', 'Dodge', 'Brothers Touring', 'convertible', 26000, 1915, 1922),
        ('chevrolet-1916-series-490-sedan', 'Chevrolet', 'Series 490 Sedan', 'sedan', 16000, 1916, 1922),
        ('ford-1928-model-a-coupe', 'Ford', 'Model A Coupe', 'coupe', 18000, 1928, 1931),
        ('chevrolet-1930-coupe', 'Chevrolet', 'Coupe', 'coupe', 15000, 1930, 1932),
        ('ford-1932-roadster', 'Ford', 'Roadster', 'convertible', 22000, 1932, 1934),
        ('packard-1930-eight-sedan', 'Packard', 'Eight Sedan', 'sedan', 90000, 1930, 1936),
        ('buick-1934-series-40', 'Buick', 'Series 40', 'sedan', 30000, 1934, 1936),
        ('chrysler-1934-airflow-imperial', 'Chrysler', 'Airflow Imperial', 'sedan', 32000, 1934, 1937),
        ('cadillac-1936-series-60', 'Cadillac', 'Series 60', 'sedan', 55000, 1936, 1938),
        ('lincoln-1936-zephyr', 'Lincoln', 'Zephyr', 'sedan', 45000, 1936, 1940),
        ('ford-1940-deluxe-coupe', 'Ford', 'Deluxe Coupe', 'coupe', 20000, 1940, 1942),
        ('chevrolet-1941-special-deluxe', 'Chevrolet', 'Special Deluxe', 'coupe', 18000, 1941, 1942),
        ('ford-1948-police-cruiser', 'Ford', 'Police Cruiser', 'sedan', 26000, 1948, 1951),
        ('cadillac-1948-series-62', 'Cadillac', 'Series 62', 'sedan', 45000, 1948, 1950),
        ('cadillac-1953-eldorado-biarritz', 'Cadillac', 'Eldorado Biarritz', 'convertible', 95000, 1953, 1956),
        ('chevrolet-1955-bel-air-sport-coupe', 'Chevrolet', 'Bel Air Sport Coupe', 'coupe', 26000, 1955, 1957),
        ('chevrolet-1955-bel-air-convertible', 'Chevrolet', 'Bel Air Convertible', 'convertible', 28000, 1955, 1957),
        ('ford-1955-fairlane', 'Ford', 'Fairlane', 'sedan', 24000, 1955, 1957),
    ]),
    '1950-2000.png': (6, 7, [
        ('chevrolet-1957-bel-air-convertible', 'Chevrolet', 'Bel Air Convertible', 'convertible', 30000, 1957, 1957),
        ('ford-1956-fairlane', 'Ford', 'Fairlane', 'sedan', 24000, 1955, 1957),
        ('chrysler-1955-300', 'Chrysler', '300', 'coupe', 35000, 1955, 1956),
        ('cadillac-1959-eldorado', 'Cadillac', 'Eldorado', 'convertible', 95000, 1959, 1960),
        ('ford-1957-thunderbird-hardtop', 'Ford', 'Thunderbird Hardtop', 'coupe', 34000, 1957, 1957),
        ('chevrolet-1957-bel-air-sedan', 'Chevrolet', 'Bel Air Sedan', 'sedan', 26000, 1957, 1957),
        ('ford-1964-mustang-coupe', 'Ford', 'Mustang Coupe', 'coupe', 25000, 1964, 1966),
        ('chevrolet-1967-camaro-coupe', 'Chevrolet', 'Camaro Coupe', 'coupe', 28000, 1967, 1969),
        ('ford-1965-mustang-convertible', 'Ford', 'Mustang Convertible', 'convertible', 27000, 1965, 1966),
        ('chevrolet-1969-camaro-coupe', 'Chevrolet', 'Camaro Coupe', 'coupe', 30000, 1969, 1969),
        ('ford-1969-mustang-mach-1', 'Ford', 'Mustang Mach 1', 'coupe', 32000, 1969, 1970),
        ('dodge-1968-charger', 'Dodge', 'Charger', 'coupe', 31000, 1968, 1970),
        ('dodge-1970-challenger', 'Dodge', 'Challenger', 'coupe', 32000, 1970, 1974),
        ('ford-1969-mustang-boss-429', 'Ford', 'Mustang Boss 429', 'coupe', 45000, 1969, 1970),
        ('plymouth-1970-duster', 'Plymouth', 'Duster', 'coupe', 24000, 1970, 1976),
        ('chevrolet-1971-chevelle', 'Chevrolet', 'Chevelle', 'coupe', 28000, 1971, 1972),
        ('pontiac-1970-gto', 'Pontiac', 'GTO', 'coupe', 30000, 1970, 1972),
        ('chevrolet-1970-nova', 'Chevrolet', 'Nova', 'coupe', 25000, 1970, 1972),
        ('toyota-1985-corolla-ae86', 'Toyota', 'Corolla AE86', 'hatchback', 18000, 1983, 1987),
        ('ferrari-1984-288-gto', 'Ferrari', '288 GTO', 'coupe', 250000, 1984, 1985),
        ('nissan-1989-skyline-r32', 'Nissan', 'Skyline R32', 'coupe', 35000, 1989, 1994),
        ('porsche-1986-959', 'Porsche', '959', 'coupe', 300000, 1986, 1993),
        ('ferrari-1984-testarossa', 'Ferrari', 'Testarossa', 'coupe', 180000, 1984, 1991),
        ('toyota-1989-supra', 'Toyota', 'Supra', 'coupe', 28000, 1986, 1993),
        ('nissan-1999-skyline-r34', 'Nissan', 'Skyline R34', 'coupe', 45000, 1999, 2002),
        ('toyota-1995-supra', 'Toyota', 'Supra Turbo', 'coupe', 40000, 1993, 2002),
        ('mazda-1994-rx7', 'Mazda', 'RX-7', 'coupe', 30000, 1992, 2002),
        ('honda-1992-nsx', 'Honda', 'NSX', 'coupe', 60000, 1990, 2005),
        ('subaru-1999-impreza-22b', 'Subaru', 'Impreza 22B', 'coupe', 35000, 1998, 2000),
        ('subaru-1999-wrx-sti', 'Subaru', 'WRX STi', 'coupe', 32000, 1994, 2000),
        ('nissan-2000-silvia-s15', 'Nissan', 'Silvia S15', 'coupe', 28000, 1999, 2002),
        ('mazda-1993-rx7-spirit-r', 'Mazda', 'RX-7 Spirit R', 'coupe', 32000, 1993, 1995),
        ('honda-1995-nsx-targa', 'Honda', 'NSX-T', 'coupe', 65000, 1995, 2005),
        ('subaru-2002-impreza-wrx', 'Subaru', 'Impreza WRX', 'coupe', 30000, 2001, 2003),
        ('mitsubishi-2000-lancer-evo-vi', 'Mitsubishi', 'Lancer Evolution VI', 'sedan', 32000, 1999, 2001),
        ('ferrari-1995-f355', 'Ferrari', 'F355', 'coupe', 100000, 1994, 1999),
        ('cadillac-2000-escalade', 'Cadillac', 'Escalade', 'suv', 50000, 1999, 2000),
        ('hummer-2000-h2', 'Hummer', 'H2', 'suv', 60000, 2002, 2009),
        ('subaru-2002-wrx-sti', 'Subaru', 'WRX STi', 'coupe', 33000, 2001, 2003),
        ('ford-2005-mustang-gt', 'Ford', 'Mustang GT', 'coupe', 30000, 2005, 2009),
        ('nissan-2000-skyline-r34-vspec', 'Nissan', 'Skyline R34 V-Spec', 'coupe', 50000, 2000, 2002),
        ('honda-2000-s2000', 'Honda', 'S2000', 'convertible', 35000, 1999, 2009),
    ]),
}


def run():
    made = []
    os.makedirs(os.path.join(ROOT, 'cars'), exist_ok=True)
    for fname, (cols, rows, rows_data) in CARS.items():
        im = Image.open(os.path.join(SRC, fname)).convert('RGB')
        for i, cell in cells(im, cols, rows):
            slug, make, model, kind, price, start, end = rows_data[i]
            out = pad(fit(cutout(cell, it=6, size=5), 120, 76))
            dest = os.path.join(ROOT, 'cars', slug + '.png')
            out.save(dest, optimize=True)
            made.append(dest)
    return made


if __name__ == '__main__':
    made = run()
    print(len(made), 'era cars')

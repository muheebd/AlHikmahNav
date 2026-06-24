import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Linking,
  Platform,
} from 'react-native';
import { WebView } from 'react-native-webview';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Colors, FontSizes, Spacing } from '../theme/colors';
import { useBuildings } from '../hooks/useBuildings';
import { Building, RootStackParamList, TabParamList } from '../types';

const CAMPUS_LAT = 8.4966;
const CAMPUS_LNG = 4.5426;

const getCategoryAbbr = (category: string) => {
  switch (category) {
    case 'Lecture Theatre':
      return 'LT';
    case 'Academic':
      return 'LR';
    case 'Library':
      return 'LIB';
    case 'Mosque':
      return 'MSQ';
    case 'Hostel':
      return 'HST';
    case 'Cafeteria':
      return 'CAF';
    case 'Clinic':
      return 'CLN';
    case 'Administrative':
      return 'ADM';
    case 'Sports':
      return 'SPT';
    case 'Security':
      return 'SEC';
    default:
      return 'BLD';
  }
};

const getCategoryColor = (category: string) => {
  switch (category) {
    case 'Lecture Theatre':
      return '#EC4899';
    case 'Academic':
      return '#3B82F6';
    case 'Library':
      return '#F59E0B';
    case 'Mosque':
      return '#10B981';
    case 'Hostel':
      return '#6366F1';
    case 'Cafeteria':
      return '#F97316';
    case 'Clinic':
      return '#EF4444';
    case 'Administrative':
      return '#8B5CF6';
    case 'Sports':
      return '#14B8A6';
    case 'Security':
      return '#6B7280';
    default:
      return '#1B6B3A';
  }
};

export default function MapScreen() {
  const { buildings, search } = useBuildings();
  const [userLocation, setUserLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [selectedBuilding, setSelectedBuilding] = useState<Building | null>(
    null,
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Building[]>([]);
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<TabParamList, 'Map'>>();

  // Get user location
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({});
        setUserLocation({
          lat: loc.coords.latitude,
          lng: loc.coords.longitude,
        });
      }
    })();
  }, []);

  // Fly to building when coming from BuildingDetail
  useEffect(() => {
    const incomingBuilding = route.params?.building;
    if (incomingBuilding) {
      setSelectedBuilding(incomingBuilding);
    }
  }, [route.params?.building]);

  const handleSearch = (text: string) => {
    setSearchQuery(text);
    if (text.trim()) {
      setSearchResults(search(text).slice(0, 5));
    } else {
      setSearchResults([]);
    }
  };

  const openDirections = (building: Building) => {
    const url = Platform.select({
      ios: `maps://app?daddr=${building.latitude},${building.longitude}&dirflg=w`,
      android: `google.navigation:q=${building.latitude},${building.longitude}&mode=w`,
    });
    if (url) {
      Linking.openURL(url).catch(() =>
        Linking.openURL(
          `https://www.google.com/maps/dir/?api=1&destination=${building.latitude},${building.longitude}`,
        ),
      );
    }
  };

  const buildMarkersJS = () => {
    if (buildings.length === 0) {
      return `
        L.marker([${CAMPUS_LAT}, ${CAMPUS_LNG}])
          .addTo(map)
          .bindPopup('<b>Al-Hikmah University</b><br>Adeta Campus, Ilorin')
          .openPopup();
      `;
    }
    return buildings
      .map((b) => {
        const abbr = getCategoryAbbr(b.category);
        const color = getCategoryColor(b.category);
        const shortName =
          b.name.length > 22 ? b.name.substring(0, 20) + '...' : b.name;
        const safeId = b.id.replace(/-/g, '_');
        return `
        var marker_${safeId} = L.marker([${b.latitude}, ${b.longitude}], {
          icon: L.divIcon({
            className: '',
            html: '<div style="display:flex;flex-direction:column;align-items:center;cursor:pointer;">' +
              '<div style="background:${color};color:white;width:38px;height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;box-shadow:0 3px 8px rgba(0,0,0,0.4);border:2px solid white;">${abbr}</div>' +
              '<div style="background:${color};color:white;padding:2px 7px;border-radius:8px;font-size:9px;font-weight:700;margin-top:2px;white-space:nowrap;box-shadow:0 1px 4px rgba(0,0,0,0.3);max-width:95px;overflow:hidden;text-overflow:ellipsis;">${shortName}</div>' +
              '</div>',
            iconAnchor: [19, 19]
          })
        }).addTo(map);

        marker_${safeId}.bindPopup(
          '<div style="font-family:sans-serif;min-width:160px;border-radius:10px;overflow:hidden;">' +
            '<div style="background:${color};color:white;padding:7px 12px;font-weight:700;font-size:13px;">' +
              '${abbr} — ${b.category}' +
            '</div>' +
            '<div style="padding:8px 12px;">' +
              '<b style="font-size:13px;display:block;margin-bottom:4px;">${b.name}</b>' +
              '<span style="color:#666;font-size:11px;">${b.services.slice(0, 2).join(' • ')}</span>' +
            '</div>' +
          '</div>'
        );

        marker_${safeId}.on('click', function() {
          window.ReactNativeWebView.postMessage(JSON.stringify({type:'building',id:'${b.id}'}));
        });
      `;
      })
      .join('\n');
  };

  const userMarkerJS = userLocation
    ? `
    L.marker([${userLocation.lat}, ${userLocation.lng}], {
      icon: L.divIcon({
        className: '',
        html: '<div style="background:#3B82F6;width:16px;height:16px;border-radius:50%;border:3px solid white;box-shadow:0 0 0 4px rgba(59,130,246,0.35);"></div>',
        iconAnchor: [8, 8]
      })
    }).addTo(map).bindPopup('<b>You are here</b>');
  `
    : '';

  const selectedMarkerJS = selectedBuilding
    ? `map.flyTo([${selectedBuilding.latitude}, ${selectedBuilding.longitude}], 20, {duration: 1});`
    : '';

  const mapHTML = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
      <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
      <style>
        * { margin:0; padding:0; box-sizing:border-box; }
        html, body, #map { width:100%; height:100%; }
        .legend {
          position:absolute; bottom:30px; right:8px;
          background:white; padding:8px 10px;
          border-radius:10px;
          box-shadow:0 2px 10px rgba(0,0,0,0.2);
          z-index:1000; font-family:sans-serif; font-size:10px;
        }
        .legend-title {
          font-weight:800; font-size:11px; color:#1B6B3A;
          margin-bottom:5px; border-bottom:1px solid #eee; padding-bottom:3px;
        }
        .legend-item { display:flex; align-items:center; gap:5px; margin-bottom:3px; }
        .legend-dot { width:12px; height:12px; border-radius:50%; flex-shrink:0; }
        .view-toggle {
          position:absolute; top:10px; left:10px;
          background:white; padding:7px 14px;
          border-radius:20px; z-index:1000;
          font-family:sans-serif; font-size:12px;
          font-weight:700; cursor:pointer;
          box-shadow:0 2px 8px rgba(0,0,0,0.25);
          color:#1B6B3A; border:2px solid #1B6B3A;
        }
        .recenter-btn {
          position:absolute; bottom:160px; right:10px;
          background:white; width:40px; height:40px;
          border-radius:50%; z-index:1000;
          display:flex; align-items:center; justify-content:center;
          box-shadow:0 2px 8px rgba(0,0,0,0.25);
          cursor:pointer; font-size:18px;
          border:none;
        }
      </style>
    </head>
    <body>
      <div id="map"></div>
      <button id="toggleView" class="view-toggle">🗺️ Street Map</button>
      <button id="recenterBtn" class="recenter-btn">📍</button>
      <div class="legend">
        <div class="legend-title">Map Legend</div>
        <div class="legend-item"><div class="legend-dot" style="background:#EC4899"></div>LT — Lecture Theatre</div>
        <div class="legend-item"><div class="legend-dot" style="background:#3B82F6"></div>LR — Lecture Room</div>
        <div class="legend-item"><div class="legend-dot" style="background:#8B5CF6"></div>ADM — Admin</div>
        <div class="legend-item"><div class="legend-dot" style="background:#F59E0B"></div>LIB — Library</div>
        <div class="legend-item"><div class="legend-dot" style="background:#10B981"></div>MSQ — Mosque</div>
        <div class="legend-item"><div class="legend-dot" style="background:#6366F1"></div>HST — Hostel</div>
        <div class="legend-item"><div class="legend-dot" style="background:#F97316"></div>CAF — Cafeteria</div>
        <div class="legend-item"><div class="legend-dot" style="background:#EF4444"></div>CLN — Clinic</div>
        <div class="legend-item"><div class="legend-dot" style="background:#14B8A6"></div>SPT — Sports</div>
        <div class="legend-item"><div class="legend-dot" style="background:#3B82F6;border:2px solid white;"></div>● You are here</div>
      </div>
      <script>
        var map = L.map('map', {zoomControl:true, maxZoom:23}).setView([${CAMPUS_LAT}, ${CAMPUS_LNG}], 19);

        var satelliteLayer = L.tileLayer('https://mt{s}.google.com/vt/lyrs=s&x={x}&y={y}&z={z}', {
          attribution: '© Google',
          subdomains: ['0', '1', '2', '3'],
          maxZoom: 23,
          maxNativeZoom: 21
        });

        var labelLayer = L.tileLayer('https://mt{s}.google.com/vt/lyrs=h&x={x}&y={y}&z={z}', {
          attribution: '© Google',
          subdomains: ['0', '1', '2', '3'],
          maxZoom: 23,
          maxNativeZoom: 21
        });

        var streetLayer = L.tileLayer('https://mt{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
          attribution: '© Google',
          subdomains: ['0', '1', '2', '3'],
          maxZoom: 23,
          maxNativeZoom: 21
        });

        satelliteLayer.addTo(map);
        labelLayer.addTo(map);
        var isSatellite = true;

        document.getElementById('toggleView').addEventListener('click', function() {
          if (isSatellite) {
            map.removeLayer(satelliteLayer);
            map.removeLayer(labelLayer);
            streetLayer.addTo(map);
            this.textContent = '🛰️ Satellite';
            isSatellite = false;
          } else {
            map.removeLayer(streetLayer);
            satelliteLayer.addTo(map);
            labelLayer.addTo(map);
            this.textContent = '🗺️ Street Map';
            isSatellite = true;
          }
        });

        document.getElementById('recenterBtn').addEventListener('click', function() {
          map.flyTo([${CAMPUS_LAT}, ${CAMPUS_LNG}], 19, {duration: 1});
        });

        ${buildMarkersJS()}
        ${userMarkerJS}
        ${selectedMarkerJS}
      </script>
    </body>
    </html>
  `;

  const handleWebViewMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'building') {
        const building = buildings.find((b) => b.id === data.id);
        if (building) setSelectedBuilding(building);
      }
    } catch (e) {}
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={18} color={Colors.gray} />
          <TextInput
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={handleSearch}
            placeholder="Search campus buildings..."
            placeholderTextColor={Colors.gray}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => {
                setSearchQuery('');
                setSearchResults([]);
              }}
            >
              <Ionicons name="close-circle" size={18} color={Colors.gray} />
            </TouchableOpacity>
          )}
        </View>

        {searchResults.length > 0 && (
          <View style={styles.searchDropdown}>
            {searchResults.map((b) => (
              <TouchableOpacity
                key={b.id}
                style={styles.searchResultItem}
                onPress={() => {
                  setSelectedBuilding(b);
                  setSearchQuery('');
                  setSearchResults([]);
                }}
              >
                <View
                  style={[
                    styles.resultDot,
                    { backgroundColor: getCategoryColor(b.category) },
                  ]}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.resultName}>{b.name}</Text>
                  <Text style={styles.resultCategory}>
                    {getCategoryAbbr(b.category)} — {b.category}
                  </Text>
                </View>
                <Ionicons
                  name="navigate-outline"
                  size={16}
                  color={Colors.primary}
                />
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      <WebView
        source={{ html: mapHTML }}
        style={styles.map}
        onMessage={handleWebViewMessage}
        javaScriptEnabled
        domStorageEnabled
        startInLoadingState
        scrollEnabled={false}
      />

      {selectedBuilding && (
        <View style={styles.bottomSheet}>
          <View style={styles.bottomSheetHandle} />
          <View style={styles.bottomSheetContent}>
            <View
              style={[
                styles.abbrBadge,
                {
                  backgroundColor: getCategoryColor(selectedBuilding.category),
                },
              ]}
            >
              <Text style={styles.abbrText}>
                {getCategoryAbbr(selectedBuilding.category)}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.bsName}>{selectedBuilding.name}</Text>
              <Text style={styles.bsCategory}>{selectedBuilding.category}</Text>
              <Text style={styles.bsServices} numberOfLines={1}>
                {selectedBuilding.services.slice(0, 3).join(' • ')}
              </Text>
            </View>
          </View>
          <View style={styles.bsActions}>
            <TouchableOpacity
              style={styles.bsBtnOutline}
              onPress={() => setSelectedBuilding(null)}
            >
              <Ionicons name="close-outline" size={16} color={Colors.primary} />
              <Text style={[styles.bsBtnText, { color: Colors.primary }]}>
                Dismiss
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.bsBtnOutline}
              onPress={() =>
                navigation.navigate('BuildingDetail', {
                  building: selectedBuilding,
                })
              }
            >
              <Ionicons
                name="information-circle-outline"
                size={16}
                color={Colors.primary}
              />
              <Text style={[styles.bsBtnText, { color: Colors.primary }]}>
                Details
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.bsBtnFill}
              onPress={() => openDirections(selectedBuilding)}
            >
              <Ionicons name="navigate" size={16} color={Colors.white} />
              <Text style={[styles.bsBtnText, { color: Colors.white }]}>
                Directions
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.grayBg },
  map: { flex: 1 },
  searchContainer: {
    position: 'absolute',
    top: 56,
    left: Spacing.md,
    right: Spacing.md,
    zIndex: 10,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.white,
    borderRadius: 14,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 6,
  },
  searchInput: { flex: 1, fontSize: FontSizes.md, color: Colors.black },
  searchDropdown: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    marginTop: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 6,
    overflow: 'hidden',
  },
  searchResultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  resultDot: { width: 10, height: 10, borderRadius: 5 },
  resultName: {
    fontSize: FontSizes.sm,
    fontWeight: '600',
    color: Colors.black,
  },
  resultCategory: { fontSize: FontSizes.xs, color: Colors.gray },
  bottomSheet: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 10,
  },
  bottomSheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.grayLight,
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 8,
  },
  bottomSheetContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: Spacing.lg,
    marginBottom: 12,
    gap: 12,
  },
  abbrBadge: {
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: 'center',
    alignItems: 'center',
  },
  abbrText: { color: Colors.white, fontSize: 12, fontWeight: '800' },
  bsName: {
    fontSize: FontSizes.lg,
    fontWeight: '800',
    color: Colors.black,
    marginBottom: 2,
  },
  bsCategory: {
    fontSize: FontSizes.xs,
    color: Colors.primary,
    fontWeight: '600',
    marginBottom: 4,
  },
  bsServices: { fontSize: FontSizes.sm, color: Colors.gray },
  bsActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
  },
  bsBtnOutline: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 10,
  },
  bsBtnFill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 10,
  },
  bsBtnText: { fontSize: FontSizes.sm, fontWeight: '600' },
});

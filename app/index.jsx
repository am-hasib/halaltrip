import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
    StyleSheet,
    Text,
    TextInput,
    View,
    TouchableOpacity,
    FlatList,
    SafeAreaView,
    StatusBar,
    ScrollView,
    RefreshControl,
} from 'react-native';

const TABS = [
    { id: 'home', label: 'Home' },
    { id: 'food', label: 'Food' },
    { id: 'mosque', label: 'Mosque' },
    { id: 'prayer', label: 'Prayer Time' },
];

const HARDCODED_HISTORY = [
    { id: '1', query: 'Halal chicken rice near Bugis' },
    { id: '2', query: 'Masjid Sultan prayer times' },
    { id: '3', query: 'MUIS certified cafes Orchard' },
    { id: '4', query: 'Nearest mosque with wudu area' },
    { id: '5', query: 'Halal ramen Tampines' },
];

const SINGAPORE_MOSQUES = [
    {
        id: '1',
        name: 'Masjid Al-Falah',
        area: 'Orchard',
        address: '22 Bideford Rd, Singapore 229923',
        distance: '0.4 km',
        walkTime: '5 min walk',
    },
    {
        id: '2',
        name: 'Masjid Sultan',
        area: 'Bugis / Kampong Glam',
        address: '3 Muscat St, Singapore 198833',
        distance: '0.6 km',
        walkTime: '8 min walk',
    },
    {
        id: '3',
        name: 'Masjid Abdul Gafoor',
        area: 'Little India / Bugis',
        address: '41 Dunlop St, Singapore 209369',
        distance: '0.9 km',
        walkTime: '11 min walk',
    },
    {
        id: '4',
        name: 'Masjid Bencoolen',
        area: 'Bencoolen / Bugis',
        address: '51 Bencoolen St, Singapore 189630',
        distance: '1.1 km',
        walkTime: '14 min walk',
    },
    {
        id: '5',
        name: 'Masjid Al-Abrar',
        area: 'Chinatown / CBD',
        address: '192 Telok Ayer St, Singapore 068635',
        distance: '1.3 km',
        walkTime: '16 min walk',
    },
    {
        id: '6',
        name: 'Masjid An-Nahdhah',
        area: 'Bishan',
        address: '9A Bishan St 14, Singapore 579786',
        distance: '1.8 km',
        walkTime: '22 min walk',
    },
    {
        id: '7',
        name: 'Masjid Darul Ghufran',
        area: 'Tampines',
        address: '503 Tampines Ave 5, Singapore 529651',
        distance: '0.7 km',
        walkTime: '9 min walk',
    },
    {
        id: '8',
        name: 'Masjid Al-Mukminin',
        area: 'Jurong East',
        address: '271 Jurong East St 21, Singapore 609603',
        distance: '0.5 km',
        walkTime: '6 min walk',
    },
];

const SINGAPORE_HALAL_FOOD = [
    {
        id: '1',
        name: 'Hjh Maimunah Restaurant',
        cuisine: 'Malay / Nasi Padang',
        area: 'Bugis / Kampong Glam',
        address: '11 Jalan Pisang, Singapore 199078',
        distance: '0.5 km',
        walkTime: '6 min walk',
    },
    {
        id: '2',
        name: 'Singapore Zam Zam',
        cuisine: 'Indian-Muslim / Murtabak',
        area: 'Bugis / Kampong Glam',
        address: '697-699 North Bridge Rd, Singapore 198675',
        distance: '0.6 km',
        walkTime: '8 min walk',
    },
    {
        id: '3',
        name: 'The Malayan Council',
        cuisine: 'Malay-Western Fusion',
        area: 'Bugis / Dunlop St',
        address: '22 Dunlop St, Singapore 209350',
        distance: '0.9 km',
        walkTime: '11 min walk',
    },
    {
        id: '4',
        name: 'Poulet (Bugis+)',
        cuisine: 'Halal French / Roast Chicken',
        area: 'Bugis',
        address: '201 Victoria St, #04-12, Singapore 188067',
        distance: '0.4 km',
        walkTime: '5 min walk',
    },
    {
        id: '5',
        name: '4Fingers Crispy Chicken',
        cuisine: 'Korean Fried Chicken',
        area: 'Orchard / Plaza Singapura',
        address: '68 Orchard Rd, #B1-07, Singapore 238839',
        distance: '0.3 km',
        walkTime: '4 min walk',
    },
    {
        id: '6',
        name: 'Swensen’s (Tampines Mall)',
        cuisine: 'Western / Desserts',
        area: 'Tampines',
        address: '4 Tampines Central 5, #03-30, Singapore 529510',
        distance: '0.6 km',
        walkTime: '8 min walk',
    },
    {
        id: '7',
        name: 'Suki-Suki Hot Pot',
        cuisine: 'Halal Hot Pot Buffet',
        area: 'Jurong East / Westgate',
        address: '3 Gateway Dr, #03-01, Singapore 608532',
        distance: '0.5 km',
        walkTime: '7 min walk',
    },
];

const MUIS_SEED_PAYLOAD = {
    date: '2026-12-22',
    day: 'Tuesday',
    friendly_date: '22 December 2026',
    hijri_date: '12 Rejab 1448H',
    times: {
        subuh: '05:39',
        syuruk: '07:03',
        zohor: '13:05',
        asar: '16:29',
        maghrib: '19:06',
        isyak: '20:21',
    },
    times_ampm: {
        subuh: '5:39 AM',
        syuruk: '7:03 AM',
        zohor: '1:05 PM',
        asar: '4:29 PM',
        maghrib: '7:06 PM',
        isyak: '8:21 PM',
    },
};

const DHIKR_STEPS = [
    { id: 'subhanallah', label: 'SubhanAllah', target: 33 },
    { id: 'alhamdulillah', label: 'Alhamdulillah', target: 33 },
    { id: 'allahuakbar', label: 'Allahu Akbar', target: 34 },
];

const parsePrayerTime = (rawTime) => {
    if (!rawTime || typeof rawTime !== 'string') {
        return { hour: 0, minute: 0, time: '--:--' };
    }
    const clean = rawTime.replace(/\s*\(.*\)/, '').trim();
    const amPmMatch = clean.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (amPmMatch) {
        let hour = Number(amPmMatch[1]);
        const minute = Number(amPmMatch[2]);
        const period = amPmMatch[3].toUpperCase();
        if (period === 'PM' && hour !== 12) hour += 12;
        if (period === 'AM' && hour === 12) hour = 0;
        return {
            hour,
            minute,
            time: `${hour % 12 || 12}:${String(minute).padStart(2, '0')} ${period}`,
        };
    }
    const [h, m] = clean.split(':').map(Number);
    const hour = Number.isFinite(h) ? h : 0;
    const minute = Number.isFinite(m) ? m : 0;
    const period = hour >= 12 ? 'PM' : 'AM';
    return {
        hour,
        minute,
        time: `${hour % 12 || 12}:${String(minute).padStart(2, '0')} ${period}`,
    };
};

const buildPrayerListFromPayload = (payload) => {
    const times = payload?.times || {};
    const ampm = payload?.times_ampm || {};
    const defs = [
        { id: 'subuh', name: 'Subuh', icon: '🌅' },
        { id: 'syuruk', name: 'Syuruk', icon: '☀️' },
        { id: 'zohor', name: 'Zohor', icon: '🌞' },
        { id: 'asar', name: 'Asar', icon: '🌤️' },
        { id: 'maghrib', name: 'Maghrib', icon: '🌇' },
        { id: 'isyak', name: 'Isyak', icon: '🌙' },
    ];

    return defs.map((def) => {
        const raw24 = times[def.id] || '00:00';
        const parsed = parsePrayerTime(raw24);
        return {
            id: def.id,
            name: def.name,
            icon: def.icon,
            hour: parsed.hour,
            minute: parsed.minute,
            time: ampm[def.id] || parsed.time,
        };
    });
};

const getSingaporeSeconds = () => {
    const now = new Date();
    const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
    const sgt = new Date(utcMs + 8 * 3600000);
    return sgt.getHours() * 3600 + sgt.getMinutes() * 60 + sgt.getSeconds();
};

const fetchWithTimeout = async (url, timeoutMs = 8000, externalSignal) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const onAbort = () => controller.abort();
    externalSignal?.addEventListener('abort', onAbort);

    try {
        return await fetch(url, {
            signal: controller.signal,
            headers: { Accept: 'application/json' },
        });
    } finally {
        clearTimeout(timer);
        externalSignal?.removeEventListener('abort', onAbort);
    }
};

const Home = () => {
    const [activeTab, setActiveTab] = useState('home');
    const [isSearching, setIsSearching] = useState(false);
    const [searchText, setSearchText] = useState('');
    const inputRef = useRef(null);

    const [mosqueQuery, setMosqueQuery] = useState('');
    const [foodQuery, setFoodQuery] = useState('');

    const [prayerMeta, setPrayerMeta] = useState({
        friendlyDate: MUIS_SEED_PAYLOAD.friendly_date,
        hijriDate: MUIS_SEED_PAYLOAD.hijri_date,
        day: MUIS_SEED_PAYLOAD.day,
    });
    const [prayerTimes, setPrayerTimes] = useState(() =>
        buildPrayerListFromPayload(MUIS_SEED_PAYLOAD)
    );
    const [isLoadingPrayers, setIsLoadingPrayers] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [prayerError, setPrayerError] = useState('');

    const [countdownText, setCountdownText] = useState('--:--:--');
    const [nextPrayer, setNextPrayer] = useState(prayerTimes[0]);
    const [sahorInfo, setSahorInfo] = useState({
        label: 'Today',
        sahor: '5:29 AM',
        iftar: '7:06 PM',
    });

    const [dhikrCount, setDhikrCount] = useState(0);
    const [dhikrStepIndex, setDhikrStepIndex] = useState(0);
    const [resetSecondsLeft, setResetSecondsLeft] = useState(null);
    const resetIntervalRef = useRef(null);
    const didResetRef = useRef(false);

    const loadPrayerTimes = useCallback(async ({ isManualRefresh = false, signal } = {}) => {
        try {
            if (isManualRefresh) {
                setIsRefreshing(true);
            } else {
                setIsLoadingPrayers(true);
            }
            setPrayerError('');

            // Primary MUIS-method live feed (AlAdhan method=11 for Singapore)
            const res = await fetchWithTimeout(
                'https://api.aladhan.com/v1/timingsByCity?city=Singapore&country=Singapore&method=11',
                8000,
                signal
            );
            const rawText = await res.text();
            if (!res.ok) {
                throw new Error(`HTTP ${res.status}`);
            }

            const json = JSON.parse(rawText);
            const timings = json?.data?.timings;
            if (!timings?.Fajr) {
                throw new Error('Missing timings in response');
            }

            const mapRow = (id, name, icon, raw) => {
                const parsed = parsePrayerTime(raw);
                return { id, name, icon, ...parsed };
            };

            const liveList = [
                mapRow('subuh', 'Subuh', '🌅', timings.Fajr),
                mapRow('syuruk', 'Syuruk', '☀️', timings.Sunrise),
                mapRow('zohor', 'Zohor', '🌞', timings.Dhuhr),
                mapRow('asar', 'Asar', '🌤️', timings.Asr),
                mapRow('maghrib', 'Maghrib', '🌇', timings.Maghrib),
                mapRow('isyak', 'Isyak', '🌙', timings.Isha),
            ];

            setPrayerTimes(liveList);
            setPrayerMeta({
                day: json?.data?.date?.gregorian?.weekday?.en || MUIS_SEED_PAYLOAD.day,
                friendlyDate: json?.data?.date?.readable || MUIS_SEED_PAYLOAD.friendly_date,
                hijriDate: json?.data?.date?.hijri?.date || MUIS_SEED_PAYLOAD.hijri_date,
            });
        } catch (err) {
            if (signal?.aborted) return;
            const msg = err?.name === 'AbortError' ? 'Timed out' : (err?.message || 'Network error');
            setPrayerError(`Sync failed (${msg}). Showing MUIS seed/cached schedule.`);
        } finally {
            setIsLoadingPrayers(false);
            setIsRefreshing(false);
        }
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        loadPrayerTimes({ signal: controller.signal });
        return () => controller.abort();
    }, [loadPrayerTimes]);

    const handleRefreshPrayers = useCallback(() => {
        loadPrayerTimes({ isManualRefresh: true });
    }, [loadPrayerTimes]);

    useEffect(() => {
        if (!prayerTimes.length) return;

        const updateBentoTimes = () => {
            const currentSeconds = getSingaporeSeconds();

            let upcoming = prayerTimes.find(
                (p) => p.hour * 3600 + p.minute * 60 > currentSeconds
            );
            let targetSeconds;

            if (upcoming) {
                targetSeconds = upcoming.hour * 3600 + upcoming.minute * 60;
            } else {
                upcoming = prayerTimes[0];
                targetSeconds = 24 * 3600 + upcoming.hour * 3600 + upcoming.minute * 60;
            }

            const diff = Math.max(0, targetSeconds - currentSeconds);
            const hrs = String(Math.floor(diff / 3600)).padStart(2, '0');
            const mins = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
            const secs = String(diff % 60).padStart(2, '0');

            setNextPrayer(upcoming);
            setCountdownText(`${hrs}:${mins}:${secs}`);

            const subuh = prayerTimes.find((p) => p.id === 'subuh') || prayerTimes[0];
            const maghrib = prayerTimes.find((p) => p.id === 'maghrib') || prayerTimes[4];
            const maghribSeconds = maghrib.hour * 3600 + maghrib.minute * 60;
            const isTodayFinished = currentSeconds >= maghribSeconds;

            const sahorTotalMins = Math.max(0, subuh.hour * 60 + subuh.minute - 10);
            const sahorH24 = Math.floor(sahorTotalMins / 60);
            const sahorM = sahorTotalMins % 60;
            const sahorPeriod = sahorH24 >= 12 ? 'PM' : 'AM';

            setSahorInfo({
                label: isTodayFinished ? 'Tomorrow' : 'Today',
                sahor: `${sahorH24 % 12 || 12}:${String(sahorM).padStart(2, '0')} ${sahorPeriod}`,
                iftar: maghrib.time,
            });
        };

        updateBentoTimes();
        const timer = setInterval(updateBentoTimes, 1000);
        return () => clearInterval(timer);
    }, [prayerTimes]);

    const handleDhikrPressIn = () => {
        didResetRef.current = false;
        let secondsLeft = 3;
        setResetSecondsLeft(secondsLeft);

        resetIntervalRef.current = setInterval(() => {
            secondsLeft -= 1;
            if (secondsLeft <= 0) {
                clearInterval(resetIntervalRef.current);
                resetIntervalRef.current = null;
                didResetRef.current = true;
                setDhikrCount(0);
                setDhikrStepIndex(0);
                setResetSecondsLeft(null);
            } else {
                setResetSecondsLeft(secondsLeft);
            }
        }, 1000);
    };

    const handleDhikrPressOut = () => {
        if (resetIntervalRef.current) {
            clearInterval(resetIntervalRef.current);
            resetIntervalRef.current = null;
        }
        setResetSecondsLeft(null);
    };

    const handleDhikrPress = () => {
        if (didResetRef.current) {
            didResetRef.current = false;
            return;
        }
        const currentStep = DHIKR_STEPS[dhikrStepIndex];
        setDhikrCount((prev) => {
            const next = prev + 1;
            if (next >= currentStep.target) {
                setDhikrStepIndex((idx) => (idx + 1) % DHIKR_STEPS.length);
                return 0;
            }
            return next;
        });
    };

    useEffect(() => {
        return () => {
            if (resetIntervalRef.current) clearInterval(resetIntervalRef.current);
        };
    }, []);

    const openSearch = () => {
        setIsSearching(true);
        setTimeout(() => inputRef.current?.focus(), 100);
    };

    const closeSearch = () => {
        setIsSearching(false);
        setSearchText('');
    };

    const renderPageContent = () => {
        switch (activeTab) {
            case 'home':
                return (
                    <ScrollView
                        style={styles.bentoScroll}
                        contentContainerStyle={styles.bentoContainer}
                        showsVerticalScrollIndicator={false}
                    >
                        <View style={styles.bentoHeader}>
                            <Text style={styles.bentoTitle}>Halal Trip</Text>
                            <Text style={styles.bentoSubtitle}>Singapore • Companion Dashboard</Text>
                        </View>

                        <TouchableOpacity
                            style={[styles.bentoCard, styles.heroCard]}
                            activeOpacity={0.85}
                            onPress={() => setActiveTab('prayer')}
                        >
                            <View>
                                <Text style={styles.cardLabel}>NEXT PRAYER • SGT</Text>
                                <Text style={styles.heroPrayerName}>
                                    {nextPrayer?.icon} {nextPrayer?.name}
                                </Text>
                                <Text style={styles.heroPrayerTime}>at {nextPrayer?.time}</Text>
                            </View>
                            <View style={styles.countdownBox}>
                                <Text style={styles.countdownLabel}>TIME LEFT</Text>
                                <Text style={styles.countdownText}>{countdownText}</Text>
                            </View>
                        </TouchableOpacity>

                        <View style={styles.bentoRow}>
                            <View style={[styles.bentoCard, styles.halfCard]}>
                                <View style={styles.badgeRow}>
                                    <Text style={styles.cardLabel}>FASTING</Text>
                                    <View style={styles.dayBadge}>
                                        <Text style={styles.dayBadgeText}>{sahorInfo.label}</Text>
                                    </View>
                                </View>
                                <View style={styles.fastRow}>
                                    <Text style={styles.fastLabel}>Sahor</Text>
                                    <Text style={styles.fastTime}>{sahorInfo.sahor}</Text>
                                </View>
                                <View style={styles.fastDivider} />
                                <View style={styles.fastRow}>
                                    <Text style={styles.fastLabel}>Iftar</Text>
                                    <Text style={styles.fastTime}>{sahorInfo.iftar}</Text>
                                </View>
                            </View>

                            <View style={[styles.bentoCard, styles.halfCard, styles.centerCard]}>
                                <Text style={styles.cardLabel}>QIBLA • SG</Text>
                                <Text style={styles.qiblaEmoji}>🧭</Text>
                                <Text style={styles.qiblaDegree}>293° NW</Text>
                                <Text style={styles.smallMuted}>From Singapore</Text>
                            </View>
                        </View>

                        <View style={styles.bentoRow}>
                            <TouchableOpacity
                                style={[styles.bentoCard, styles.halfCard]}
                                activeOpacity={0.8}
                                onPress={() => setActiveTab('food')}
                            >
                                <Text style={styles.quickEmoji}>🍽️</Text>
                                <Text style={styles.quickTitle}>Halal Food</Text>
                                <Text style={styles.smallMuted}>Find MUIS spots near you →</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.bentoCard, styles.halfCard]}
                                activeOpacity={0.8}
                                onPress={() => setActiveTab('mosque')}
                            >
                                <Text style={styles.quickEmoji}>🕌</Text>
                                <Text style={styles.quickTitle}>Mosques</Text>
                                <Text style={styles.smallMuted}>Nearest prayer areas →</Text>
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity
                            style={[
                                styles.bentoCard,
                                styles.dhikrCardCol,
                                resetSecondsLeft !== null && styles.dhikrResettingCard,
                            ]}
                            activeOpacity={0.85}
                            delayLongPress={3000}
                            onPressIn={handleDhikrPressIn}
                            onPressOut={handleDhikrPressOut}
                            onPress={handleDhikrPress}
                        >
                            <View style={styles.dhikrTopRow}>
                                <View style={styles.dhikrTextCol}>
                                    <Text style={styles.cardLabel}>
                                        {resetSecondsLeft !== null
                                            ? `HOLD TO RESET • ${resetSecondsLeft}S`
                                            : 'DAILY TASBIH • TAP TO COUNT'}
                                    </Text>
                                    <Text style={styles.dhikrPhrase}>
                                        {DHIKR_STEPS[dhikrStepIndex].label}
                                    </Text>
                                    <Text style={styles.smallMuted}>
                                        {resetSecondsLeft !== null
                                            ? 'Keep holding for 3 seconds to reset'
                                            : '33/34 each • Hold 3s to reset'}
                                    </Text>
                                </View>

                                <View style={styles.dhikrBadge}>
                                    <Text style={styles.dhikrNumber}>{dhikrCount}</Text>
                                    <Text style={styles.dhikrTarget}>
                                        /{DHIKR_STEPS[dhikrStepIndex].target}
                                    </Text>
                                </View>
                            </View>

                            <View style={styles.dhikrPillsRow}>
                                {DHIKR_STEPS.map((step, index) => {
                                    const active = index === dhikrStepIndex;
                                    return (
                                        <TouchableOpacity
                                            key={step.id}
                                            style={[styles.dhikrPill, active && styles.dhikrPillActive]}
                                            onPress={() => {
                                                setDhikrStepIndex(index);
                                                setDhikrCount(0);
                                            }}
                                            activeOpacity={0.75}
                                        >
                                            <Text
                                                style={[styles.dhikrPillText, active && styles.dhikrPillTextActive]}
                                                numberOfLines={1}
                                            >
                                                {step.label}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                        </TouchableOpacity>
                    </ScrollView>
                );

            case 'food': {
                const filteredFood = SINGAPORE_HALAL_FOOD.filter((item) => {
                    const q = foodQuery.trim().toLowerCase();
                    if (!q) return true;
                    return (
                        item.name.toLowerCase().includes(q) ||
                        item.cuisine.toLowerCase().includes(q) ||
                        item.area.toLowerCase().includes(q) ||
                        item.address.toLowerCase().includes(q)
                    );
                });

                return (
                    <View style={styles.mosqueContainer}>
                        <View style={styles.mosqueSearchBox}>
                            <Text style={styles.mosqueSearchIcon}>🍽️</Text>
                            <TextInput
                                style={styles.mosqueSearchInput}
                                value={foodQuery}
                                onChangeText={setFoodQuery}
                                placeholder="Search food or area (e.g. Murtabak, Bugis, Orchard)"
                                placeholderTextColor="#8E918F"
                                returnKeyType="search"
                            />
                            {foodQuery.length > 0 && (
                                <TouchableOpacity onPress={() => setFoodQuery('')}>
                                    <Text style={styles.clearText}>✕</Text>
                                </TouchableOpacity>
                            )}
                        </View>

                        <FlatList
                            data={filteredFood}
                            keyExtractor={(item) => item.id}
                            keyboardShouldPersistTaps="handled"
                            showsVerticalScrollIndicator={false}
                            ListEmptyComponent={
                                <Text style={styles.emptyText}>No halal food found for "{foodQuery}"</Text>
                            }
                            renderItem={({ item }) => (
                                <View style={styles.mosqueCard}>
                                    <View style={styles.mosquePinCircle}>
                                        <Text style={styles.mosquePinEmoji}>🍴</Text>
                                    </View>
                                    <View style={styles.mosqueInfo}>
                                        <Text style={styles.mosqueName}>{item.name}</Text>
                                        <Text style={styles.mosqueArea}>
                                            {item.cuisine} • {item.area}
                                        </Text>
                                        <Text style={styles.mosqueAddress} numberOfLines={1}>
                                            {item.address}
                                        </Text>
                                    </View>
                                    <View style={styles.mosqueDistanceCol}>
                                        <Text style={styles.mosqueDistance}>{item.distance}</Text>
                                        <Text style={styles.mosqueWalk}>{item.walkTime}</Text>
                                    </View>
                                </View>
                            )}
                        />
                    </View>
                );
            }

            case 'mosque': {
                const filteredMosques = SINGAPORE_MOSQUES.filter((item) => {
                    const q = mosqueQuery.trim().toLowerCase();
                    if (!q) return true;
                    return (
                        item.name.toLowerCase().includes(q) ||
                        item.area.toLowerCase().includes(q) ||
                        item.address.toLowerCase().includes(q)
                    );
                });

                return (
                    <View style={styles.mosqueContainer}>
                        <View style={styles.mosqueSearchBox}>
                            <Text style={styles.mosqueSearchIcon}>📍</Text>
                            <TextInput
                                style={styles.mosqueSearchInput}
                                value={mosqueQuery}
                                onChangeText={setMosqueQuery}
                                placeholder="Search location (e.g. Orchard, Bugis, Jurong)"
                                placeholderTextColor="#8E918F"
                                returnKeyType="search"
                            />
                            {mosqueQuery.length > 0 && (
                                <TouchableOpacity onPress={() => setMosqueQuery('')}>
                                    <Text style={styles.clearText}>✕</Text>
                                </TouchableOpacity>
                            )}
                        </View>

                        <FlatList
                            data={filteredMosques}
                            keyExtractor={(item) => item.id}
                            keyboardShouldPersistTaps="handled"
                            showsVerticalScrollIndicator={false}
                            ListEmptyComponent={
                                <Text style={styles.emptyText}>No mosques found for "{mosqueQuery}"</Text>
                            }
                            renderItem={({ item }) => (
                                <View style={styles.mosqueCard}>
                                    <View style={styles.mosquePinCircle}>
                                        <Text style={styles.mosquePinEmoji}>🕌</Text>
                                    </View>
                                    <View style={styles.mosqueInfo}>
                                        <Text style={styles.mosqueName}>{item.name}</Text>
                                        <Text style={styles.mosqueArea}>{item.area}</Text>
                                        <Text style={styles.mosqueAddress} numberOfLines={1}>
                                            {item.address}
                                        </Text>
                                    </View>
                                    <View style={styles.mosqueDistanceCol}>
                                        <Text style={styles.mosqueDistance}>{item.distance}</Text>
                                        <Text style={styles.mosqueWalk}>{item.walkTime}</Text>
                                    </View>
                                </View>
                            )}
                        />
                    </View>
                );
            }

            case 'prayer': {
                const nextPrayerId = prayerTimes.length ? nextPrayer?.id : null;

                return (
                    <ScrollView
                        style={styles.prayerScroll}
                        contentContainerStyle={styles.prayerContainer}
                        showsVerticalScrollIndicator={false}
                        refreshControl={
                            <RefreshControl
                                refreshing={isRefreshing}
                                onRefresh={handleRefreshPrayers}
                                colors={['#10B981']}
                                progressBackgroundColor="#1E1F20"
                                tintColor="#10B981"
                            />
                        }
                    >
                        <View style={styles.prayerHeaderCard}>
                            <Text style={styles.prayerLocation}>Singapore • MUIS</Text>
                            <Text style={styles.prayerDate}>
                                {prayerMeta.day}, {prayerMeta.friendlyDate} • {prayerMeta.hijriDate}
                            </Text>
                        </View>

                        {prayerError ? (
                            <View style={styles.prayerErrorCard}>
                                <Text style={styles.prayerErrorText}>{prayerError}</Text>
                            </View>
                        ) : null}

                        {isLoadingPrayers && prayerTimes.length === 0 ? (
                            <Text style={styles.emptyText}>Loading live MUIS prayer times...</Text>
                        ) : (
                            <View style={styles.prayerList}>
                                {prayerTimes.map((item) => {
                                    const isNext = item.id === nextPrayerId;
                                    return (
                                        <View
                                            key={item.id}
                                            style={[styles.prayerRow, isNext && styles.nextPrayerRow]}
                                        >
                                            <View style={styles.prayerNameWrap}>
                                                <Text style={styles.prayerEmoji}>{item.icon}</Text>
                                                <Text style={[styles.prayerName, isNext && styles.nextPrayerText]}>
                                                    {item.name}
                                                </Text>
                                                {isNext && (
                                                    <View style={styles.nextBadge}>
                                                        <Text style={styles.nextBadgeText}>NEXT</Text>
                                                    </View>
                                                )}
                                            </View>
                                            <Text style={[styles.prayerTime, isNext && styles.nextPrayerText]}>
                                                {item.time}
                                            </Text>
                                        </View>
                                    );
                                })}
                            </View>
                        )}
                    </ScrollView>
                );
            }

            default:
                return null;
        }
    };

    const filteredHistory = HARDCODED_HISTORY.filter((h) =>
        h.query.toLowerCase().includes(searchText.trim().toLowerCase())
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#075E54" />

            {!isSearching ? (
                <View style={styles.topBar}>
                    <View style={styles.tabsRow}>
                        {TABS.map((tab) => {
                            const isActive = activeTab === tab.id;
                            return (
                                <TouchableOpacity
                                    key={tab.id}
                                    style={[styles.tabItem, isActive && styles.activeTabItem]}
                                    onPress={() => setActiveTab(tab.id)}
                                    activeOpacity={0.7}
                                >
                                    <Text
                                        style={[styles.tabText, isActive && styles.activeTabText]}
                                        numberOfLines={1}
                                    >
                                        {tab.label}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                    <TouchableOpacity style={styles.searchTrigger} onPress={openSearch} activeOpacity={0.7}>
                        <Text style={styles.searchIcon}>🔍</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <View style={styles.searchActiveBar}>
                    <TouchableOpacity onPress={closeSearch} style={styles.backButton}>
                        <Text style={styles.backText}>←</Text>
                    </TouchableOpacity>
                    <View style={styles.inputWrapper}>
                        <TextInput
                            ref={inputRef}
                            style={styles.input}
                            value={searchText}
                            onChangeText={setSearchText}
                            placeholder="Discover the halal thing around you"
                            placeholderTextColor="#8E918F"
                            autoFocus
                            returnKeyType="search"
                        />
                        {searchText.length > 0 && (
                            <TouchableOpacity onPress={() => setSearchText('')}>
                                <Text style={styles.clearText}>✕</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                </View>
            )}

            {isSearching ? (
                <View style={styles.historyContainer}>
                    <Text style={styles.historyHeader}>Recent Searches</Text>
                    <FlatList
                        data={filteredHistory}
                        keyExtractor={(item) => item.id}
                        keyboardShouldPersistTaps="handled"
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                style={styles.historyItem}
                                onPress={() => setSearchText(item.query)}
                            >
                                <Text style={styles.historyIcon}>🕒</Text>
                                <Text style={styles.historyText}>{item.query}</Text>
                            </TouchableOpacity>
                        )}
                    />
                </View>
            ) : (
                <View style={styles.body}>{renderPageContent()}</View>
            )}
        </SafeAreaView>
    );
};

export default Home;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#097969',
        paddingTop: (StatusBar.currentHeight || 0) + 12,
    },
    topBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 10,
        paddingTop: 12,
        paddingBottom: 10,
        backgroundColor: '#075E54',
        elevation: 4,
    },
    tabsRow: { flex: 1, flexDirection: 'row', alignItems: 'center' },
    tabItem: {
        paddingVertical: 8,
        paddingHorizontal: 8,
        marginRight: 4,
        borderBottomWidth: 2,
        borderBottomColor: 'transparent',
    },
    activeTabItem: { borderBottomColor: '#ECFFDC' },
    tabText: { color: '#A3D9C9', fontSize: 13, fontWeight: '600' },
    activeTabText: { color: '#ECFFDC', fontWeight: '700' },
    searchTrigger: {
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: '#1E1F20',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#10B981',
        elevation: 4,
    },
    searchIcon: { fontSize: 16 },
    searchActiveBar: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingTop: 12,
        paddingBottom: 10,
        backgroundColor: '#075E54',
        elevation: 4,
    },
    backButton: { paddingRight: 12, paddingVertical: 4 },
    backText: { color: '#ECFFDC', fontSize: 22, fontWeight: '700' },
    inputWrapper: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1E1F20',
        borderRadius: 999,
        paddingHorizontal: 16,
        height: 44,
        borderWidth: 1.5,
        borderColor: '#10B981',
    },
    input: { flex: 1, color: '#E3E3E3', fontSize: 14 },
    clearText: { color: '#8E918F', fontSize: 16, paddingLeft: 8 },
    historyContainer: { flex: 1, backgroundColor: '#131314', paddingTop: 12, paddingHorizontal: 16 },
    historyHeader: { color: '#8E918F', fontSize: 12, fontWeight: '600', textTransform: 'uppercase', marginBottom: 8 },
    historyItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#252627' },
    historyIcon: { fontSize: 14, marginRight: 12 },
    historyText: { color: '#E3E3E3', fontSize: 15 },
    body: { flex: 1, paddingHorizontal: 12 },
    bentoScroll: { width: '100%', flex: 1 },
    bentoContainer: { paddingVertical: 14, gap: 12 },
    bentoHeader: { marginBottom: 4 },
    bentoTitle: { fontWeight: '700', fontSize: 24, color: '#ECFFDC', letterSpacing: 1.2, textTransform: 'uppercase' },
    bentoSubtitle: { fontSize: 13, color: '#A3D9C9', marginTop: 2 },
    bentoRow: { flexDirection: 'row', gap: 12 },
    bentoCard: { backgroundColor: '#1E1F20', borderRadius: 18, padding: 16, elevation: 4 },
    heroCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#0A4D3C', borderWidth: 1.5, borderColor: '#10B981', paddingVertical: 20 },
    cardLabel: { color: '#10B981', fontSize: 10, fontWeight: '800', letterSpacing: 0.8 },
    heroPrayerName: { color: '#ECFFDC', fontSize: 22, fontWeight: '700', marginTop: 4 },
    heroPrayerTime: { color: '#A3D9C9', fontSize: 13, marginTop: 2 },
    countdownBox: { alignItems: 'flex-end' },
    countdownLabel: { color: '#A3D9C9', fontSize: 10, fontWeight: '700', letterSpacing: 0.6 },
    countdownText: { color: '#ECFFDC', fontSize: 24, fontWeight: '800', marginTop: 2, fontVariant: ['tabular-nums'] },
    halfCard: { flex: 1 },
    centerCard: { alignItems: 'center', justifyContent: 'center' },
    badgeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
    dayBadge: { backgroundColor: '#10B981', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
    dayBadgeText: { color: '#131314', fontSize: 9, fontWeight: '800', textTransform: 'uppercase' },
    fastRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 },
    fastLabel: { color: '#A3D9C9', fontSize: 13 },
    fastTime: { color: '#ECFFDC', fontSize: 15, fontWeight: '700' },
    fastDivider: { height: 1, backgroundColor: '#2E3134', marginVertical: 4 },
    qiblaEmoji: { fontSize: 28, marginVertical: 6 },
    qiblaDegree: { color: '#ECFFDC', fontSize: 18, fontWeight: '700' },
    quickEmoji: { fontSize: 24, marginBottom: 8 },
    quickTitle: { color: '#ECFFDC', fontSize: 16, fontWeight: '700', marginBottom: 2 },
    smallMuted: { color: '#9AA0A6', fontSize: 11, marginTop: 2 },
    dhikrCardCol: { gap: 12 },
    dhikrResettingCard: { borderWidth: 1.5, borderColor: '#F59E0B' },
    dhikrTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    dhikrTextCol: { flex: 1, marginRight: 12 },
    dhikrPhrase: { color: '#ECFFDC', fontSize: 15, fontWeight: '700', marginTop: 4 },
    dhikrBadge: { minWidth: 54, height: 54, borderRadius: 27, backgroundColor: '#0A4D3C', borderWidth: 1.5, borderColor: '#10B981', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 },
    dhikrNumber: { color: '#ECFFDC', fontSize: 20, fontWeight: '800' },
    dhikrTarget: { color: '#A3D9C9', fontSize: 10, fontWeight: '700', marginTop: -2 },
    dhikrPillsRow: { flexDirection: 'row', gap: 6 },
    dhikrPill: { flex: 1, paddingVertical: 7, paddingHorizontal: 6, borderRadius: 10, backgroundColor: '#2A2C2E', alignItems: 'center' },
    dhikrPillActive: { backgroundColor: '#0A4D3C', borderWidth: 1, borderColor: '#10B981' },
    dhikrPillText: { color: '#9AA0A6', fontSize: 11, fontWeight: '600' },
    dhikrPillTextActive: { color: '#ECFFDC', fontWeight: '700' },
    mosqueContainer: { width: '100%', flex: 1, paddingTop: 14 },
    mosqueSearchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1E1F20', borderRadius: 999, paddingHorizontal: 16, height: 48, marginBottom: 14, borderWidth: 1.5, borderColor: '#10B981', elevation: 6, shadowColor: '#10B981' },
    mosqueSearchIcon: { fontSize: 16, marginRight: 10 },
    mosqueSearchInput: { flex: 1, color: '#E3E3E3', fontSize: 14 },
    mosqueCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1E1F20', borderRadius: 14, padding: 14, marginBottom: 10, elevation: 3 },
    mosquePinCircle: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#0A4D3C', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
    mosquePinEmoji: { fontSize: 18 },
    mosqueInfo: { flex: 1, marginRight: 8 },
    mosqueName: { color: '#ECFFDC', fontSize: 15, fontWeight: '700' },
    mosqueArea: { color: '#10B981', fontSize: 12, fontWeight: '600', marginTop: 2 },
    mosqueAddress: { color: '#9AA0A6', fontSize: 12, marginTop: 2 },
    mosqueDistanceCol: { alignItems: 'flex-end' },
    mosqueDistance: { color: '#ECFFDC', fontSize: 14, fontWeight: '700' },
    mosqueWalk: { color: '#A3D9C9', fontSize: 11, marginTop: 2 },
    emptyText: { color: '#D1F2EB', textAlign: 'center', marginTop: 24, fontSize: 14 },
    prayerScroll: { width: '100%', flex: 1 },
    prayerContainer: { flexGrow: 1, paddingTop: 20, paddingBottom: 28 },
    prayerHeaderCard: { backgroundColor: '#075E54', borderRadius: 16, padding: 18, marginBottom: 16, alignItems: 'center', elevation: 4 },
    prayerLocation: { color: '#ECFFDC', fontSize: 20, fontWeight: '700', letterSpacing: 0.5 },
    prayerDate: { color: '#A3D9C9', fontSize: 13, marginTop: 4, textAlign: 'center' },
    prayerErrorCard: { backgroundColor: '#3B1D1E', borderWidth: 1, borderColor: '#F87171', borderRadius: 12, padding: 12, marginBottom: 14 },
    prayerErrorText: { color: '#FECACA', fontSize: 13, textAlign: 'center' },
    prayerList: { gap: 10 },
    prayerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#1E1F20', borderRadius: 14, paddingVertical: 16, paddingHorizontal: 18, elevation: 3 },
    nextPrayerRow: { backgroundColor: '#0A4D3C', borderWidth: 1.5, borderColor: '#10B981', elevation: 6 },
    prayerNameWrap: { flexDirection: 'row', alignItems: 'center' },
    prayerEmoji: { fontSize: 18, marginRight: 12 },
    prayerName: { color: '#E3E3E3', fontSize: 16, fontWeight: '600' },
    prayerTime: { color: '#A3D9C9', fontSize: 16, fontWeight: '700' },
    nextPrayerText: { color: '#ECFFDC' },
    nextBadge: { marginLeft: 10, backgroundColor: '#10B981', borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2 },
    nextBadgeText: { color: '#131314', fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
});
$(document).ready(function() {
    let selectedPrefectures = ['11', '12', '13', '14']; // pref_cd形式
    let isSpinning = false;
    let allStations = [];
    let stationsData = []; // CSVから読み込んだデータ
    let spinInterval;
    let currentScrollPosition = 0;
    let currentSpeed = 0;
    let isStopping = false;
    let marker = null;
    
    // 都道府県コードと名前のマッピング
    const prefectureNames = {
        '11': '埼玉県',
        '12': '千葉県', 
        '13': '東京都',
        '14': '神奈川県'
    };
    
    // 初期化
    loadStationsFromCSV();
    
    // CSVファイルから駅データを読み込み
    function loadStationsFromCSV() {
        $.ajax({
            url: 'station.csv',
            type: 'GET',
            dataType: 'text',
            success: function(data) {
                parseCSVData(data);
                updateStationList();
                setupReel();
            },
            error: function() {
                console.error('station.csvの読み込みに失敗しました');
                alert('station.csvファイルが見つかりません。ファイルを確認してください。');
            }
        });
    }
    
    // CSVデータを解析
    function parseCSVData(csvData) {
        const lines = csvData.trim().split('\n');
        const headers = lines[0].split(',');
        
        // ヘッダーのインデックスを取得
        const stationNameIndex = headers.indexOf('station_name');
        const prefCdIndex = headers.indexOf('pref_cd');
        
        stationsData = [];
        for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split(',');
            if (values.length >= Math.max(stationNameIndex, prefCdIndex) + 1) {
                const prefCd = values[prefCdIndex].trim();
                const stationName = values[stationNameIndex].trim();
                
                // 対象の都道府県のみ
                if (['11', '12', '13', '14'].includes(prefCd) && stationName) {
                    stationsData.push({
                        station: stationName,
                        prefecture: prefectureNames[prefCd],
                        pref_cd: prefCd
                    });
                }
            }
        }
    }
    
    
    // フィルター変更時の処理
    $('.prefecture-filter').on('change', function() {
        selectedPrefectures = [];
        $('.prefecture-filter:checked').each(function() {
            const prefName = $(this).val();
            const prefCd = Object.keys(prefectureNames).find(key => prefectureNames[key] === prefName);
            if (prefCd) {
                selectedPrefectures.push(prefCd);
            }
        });
        updateStationList();
        setupReel();
    });
    
    // 駅リストを更新
    function updateStationList() {
        allStations = [];
        selectedPrefectures.forEach(prefCd => {
            stationsData.forEach(stationData => {
                if (stationData.pref_cd === prefCd) {
                    allStations.push({
                        station: stationData.station,
                        prefecture: stationData.prefecture,
                        pref_cd: stationData.pref_cd
                    });
                }
            });
        });
    }
    
    // 配列をシャッフルする関数
    function shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }
    
    // リールをセットアップ
    function setupReel() {
        const $reelInner = $('.reel-inner');
        $reelInner.empty();
        
        if (allStations.length === 0) return;
        
        // 駅リストをランダムにシャッフル
        const shuffledStations = shuffleArray(allStations);
        
        // スマホでは軽量化：アイテム数を減らす
        const baseItems = window.innerWidth <= 600 ? 50 : 100;
        const totalItems = Math.max(baseItems, shuffledStations.length * (window.innerWidth <= 600 ? 3 : 10));
        
        // リールに表示する駅の配列を作成（ランダム順序）
        const reelStations = [];
        for (let i = 0; i < totalItems; i++) {
            // 毎回新しくシャッフルして偏りを防ぐ
            if (i % shuffledStations.length === 0 && i > 0) {
                const newShuffled = shuffleArray(allStations);
                reelStations.push(...newShuffled);
            } else if (i < shuffledStations.length) {
                reelStations.push(shuffledStations[i]);
            } else {
                reelStations.push(shuffledStations[i % shuffledStations.length]);
            }
        }
        
        // リールアイテムを作成
        const fragment = document.createDocumentFragment(); // パフォーマンス改善
        for (let i = 0; i < Math.min(totalItems, reelStations.length); i++) {
            const stationData = reelStations[i];
            const $item = $('<div>')
                .addClass('reel-item')
                .text(stationData.station + '駅')
                .data('station', stationData.station)
                .data('prefecture', stationData.prefecture)
                .data('pref_cd', stationData.pref_cd);
            $(fragment).append($item);
        }
        $reelInner.append(fragment);
        
        // 初期位置（中央付近から開始）
        const itemHeight = getItemHeight();
        const startPosition = Math.floor(Math.min(totalItems, reelStations.length) / 4) * itemHeight;
        currentScrollPosition = -startPosition;
        $reelInner.css('top', currentScrollPosition);
    }
    
    // 継続的な回転（レスポンシブ対応）
    function continuousRotation() {
        const $reelInner = $('.reel-inner');
        const itemHeight = getItemHeight();
        
        currentScrollPosition -= currentSpeed;
        $reelInner.css('top', currentScrollPosition);
        
        // リールが一周したらリセット（シームレスループ）
        const totalHeight = $('.reel-item').length * itemHeight;
        if (Math.abs(currentScrollPosition) >= totalHeight - itemHeight * 10) {
            currentScrollPosition = -itemHeight * 10;
        }
    }
    
    // アイテムの高さを取得（レスポンシブ対応）
    function getItemHeight() {
        if (window.innerWidth <= 400) {
            return 60;
        } else if (window.innerWidth <= 600) {
            return 80;
        } else {
            return 120;
        }
    }
    
    // 現在表示中の駅を取得（次の駅を選択）
    function getCurrentVisibleStation() {
        const itemHeight = getItemHeight();
        const windowCenter = itemHeight / 2; // ウィンドウの中央
        const currentIndex = Math.round(Math.abs(currentScrollPosition + windowCenter) / itemHeight);
        
        // 次の駅（後ろの駅）を選択
        const nextIndex = currentIndex + 1;
        const $items = $('.reel-item');
        
        if (nextIndex >= 0 && nextIndex < $items.length) {
            const $item = $items.eq(nextIndex);
            return {
                station: $item.data('station'),
                prefecture: $item.data('prefecture'),
                element: $item,
                index: nextIndex
            };
        }
        return null;
    }
    
    // スタートボタンクリック時の処理
    $('#spinButton').on('click', function() {
        if (isSpinning) return;
        
        if (selectedPrefectures.length === 0) {
            alert('少なくとも1つの都道府県を選択してください');
            return;
        }
        
        if (allStations.length === 0) {
            return;
        }
        
        isSpinning = true;
        isStopping = false;
        // スマホでは速度を落とす
        currentSpeed = window.innerWidth <= 600 ? 12 : 18;
        $(this).prop('disabled', true);
        $('#stopButton').prop('disabled', false);
        $('#result').text('');
        
        // 継続的な回転を開始（スマホでは30FPS、PCでは60FPS）
        const fps = window.innerWidth <= 600 ? 33 : 16;
        spinInterval = setInterval(continuousRotation, fps);
    });
    
    // 減速停止処理
    function startSlowDown() {
        if (isStopping) return;
        
        isStopping = true;
        const startSpeed = currentSpeed;
        const slowDownDuration = 3000; // 3秒
        const startTime = Date.now();
        
        $('#stopButton').prop('disabled', true);
        
        const slowDownInterval = setInterval(() => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / slowDownDuration, 1);
            
            // イージングアウト関数で減速
            const easeProgress = 1 - Math.pow(1 - progress, 3);
            currentSpeed = startSpeed * (1 - easeProgress);
            
            if (progress >= 1) {
                clearInterval(slowDownInterval);
                clearInterval(spinInterval);
                
                // 最終位置調整
                finalPositionAdjustment();
            }
        }, 16);
    }
    
    // 最終位置調整
    function finalPositionAdjustment() {
        const $reelInner = $('.reel-inner');
        const itemHeight = getItemHeight();
        
        // 現在表示中の駅（次の駅）を取得
        const currentStation = getCurrentVisibleStation();
        
        if (currentStation) {
            // 選択された駅（次の駅）が中央に来るように調整
            const exactPosition = -(currentStation.index * itemHeight);
            
            // スムーズに正確な位置に移動（スマホでは短縮）
            const animationDuration = window.innerWidth <= 600 ? 300 : 500;
            
            $reelInner.animate({
                top: exactPosition
            }, {
                duration: animationDuration,
                easing: 'easeOutQuad',
                complete: function() {
                    currentScrollPosition = exactPosition;
                    
                    // 結果表示
                    $('#result').text(`選ばれた駅: ${currentStation.station}駅（${currentStation.prefecture}）`);
                    
                    // Google Mapを表示（APIが利用可能な場合のみ）
                    if (typeof google !== 'undefined' && window.map) {
                        // スマホでは少し遅らせてマップを更新（負荷軽減）
                        const mapDelay = window.innerWidth <= 600 ? 500 : 0;
                        setTimeout(() => {
                            showStationOnMap(currentStation.station, currentStation.prefecture);
                        }, mapDelay);
                    } else {
                        // APIが利用できない場合は駅名のみ表示
                        $('#mapPlaceholder .placeholder-text').text(`${currentStation.station}駅（${currentStation.prefecture}）の地図を表示するには Google Maps API が必要です`);
                    }
                    
                    // ボタン状態をリセット
                    isSpinning = false;
                    isStopping = false;
                    currentSpeed = 0;
                    $('#spinButton').prop('disabled', false);
                    $('#stopButton').prop('disabled', true);
                }
            });
        } else {
            // フォールバック処理
            isSpinning = false;
            isStopping = false;
            currentSpeed = 0;
            $('#spinButton').prop('disabled', false);
            $('#stopButton').prop('disabled', true);
        }
    }
    
    // ストップボタンクリック時の処理
    $('#stopButton').on('click', function() {
        if (!isSpinning || isStopping) return;
        
        startSlowDown();
    });
    
    // Google Mapで駅の場所を表示
    function showStationOnMap(stationName, prefecture) {
        // Google Maps APIが読み込まれているかチェック
        if (typeof google === 'undefined' || !google.maps || !window.map) {
            console.warn('Google Maps APIが読み込まれていません');
            return;
        }
        
        console.log(`駅検索開始: ${stationName}駅 (${prefecture})`);
        
        const service = new google.maps.places.PlacesService(window.map);
        
        // 駅名と都道府県で検索
        const searchQuery = `${stationName}駅 ${prefecture}`;
        console.log(`検索クエリ: ${searchQuery}`);
        
        const request = {
            query: searchQuery,
            fields: ['name', 'geometry', 'formatted_address']
        };
        
        service.textSearch(request, (results, status) => {
            console.log(`textSearch ステータス: ${status}`);
            
            if (status === google.maps.places.PlacesServiceStatus.OK && results && results.length > 0) {
                console.log(`検索成功: ${results.length}件の結果`);
                
                // 最初の結果を使用
                const result = results[0];
                console.log(`選択された駅: ${result.name}`);
                
                // 座標情報を取得してマップを更新
                updateMapWithStation(result, stationName, prefecture);
            } else {
                console.warn(`駅の検索に失敗しました: ${searchQuery}`);
                // フォールバック: 都道府県の中心を表示
                showPrefectureCenter(prefecture);
            }
        });
    }
    
    // 駅の座標情報を使ってマップを更新する関数
    function updateMapWithStation(result, stationName, prefecture) {
        try {
            console.log(`駅をマップに表示: ${result.name}`);
            
            // 座標情報を取得
            if (!result.geometry || !result.geometry.location) {
                console.error('座標情報が見つかりません');
                showPrefectureCenter(prefecture);
                return;
            }
            
            const location = result.geometry.location;
            
            // 座標を取得（LatLngオブジェクトの場合とプロパティの場合に対応）
            let lat, lng;
            if (typeof location.lat === 'function') {
                lat = location.lat();
                lng = location.lng();
            } else {
                lat = location.lat;
                lng = location.lng;
            }
            
            console.log(`取得した座標: lat=${lat}, lng=${lng}`);
            
            if (!lat || !lng || isNaN(lat) || isNaN(lng)) {
                console.error('無効な座標です');
                showPrefectureCenter(prefecture);
                return;
            }
            
            // 座標オブジェクトを作成
            const stationLocation = new google.maps.LatLng(lat, lng);
            
            // マップの中心を駅の位置に移動し、ズーム
            console.log('マップを更新中...');
            window.map.setCenter(stationLocation);
            window.map.setZoom(15);
            
            // 既存のマーカーを削除
            if (marker) {
                marker.setMap(null);
            }
            
            // 駅の位置にマーカーを追加
            marker = new google.maps.Marker({
                position: stationLocation,
                map: window.map,
                title: `${stationName}駅`,
                animation: google.maps.Animation.DROP
            });
            
            // 情報ウィンドウを作成
            const infoWindow = new google.maps.InfoWindow({
                content: `<div style="padding: 10px; font-family: Arial, sans-serif;">
                            <strong style="font-size: 16px;">${stationName}駅</strong><br>
                            <span style="color: #666;">${prefecture}</span><br>
                            <small style="color: #888;">${result.name}</small><br>
                            <small style="color: #aaa;">${result.formatted_address || ''}</small>
                          </div>`
            });
            
            // マーカークリック時に情報ウィンドウを表示
            marker.addListener('click', () => {
                infoWindow.open(window.map, marker);
            });
            
            // 自動的に情報ウィンドウを表示
            setTimeout(() => {
                infoWindow.open(window.map, marker);
            }, 500);
            
            console.log('マップの更新が完了しました');
            
        } catch (error) {
            console.error('updateMapWithStation でエラーが発生:', error);
            showPrefectureCenter(prefecture);
        }
    }
    
    
    // 都道府県の中心位置を取得
    function getPrefectureCenter(prefecture) {
        const prefectureLocations = {
            '埼玉県': { lat: 35.8569, lng: 139.6489 },    // さいたま市
            '千葉県': { lat: 35.6074, lng: 140.1232 },    // 千葉市
            '東京都': { lat: 35.6895, lng: 139.6917 },    // 東京駅周辺
            '神奈川県': { lat: 35.4478, lng: 139.6425 }   // 横浜市
        };
        return prefectureLocations[prefecture] || { lat: 35.6895, lng: 139.6917 };
    }
    
    // 都道府県の中心地を表示（フォールバック）
    function showPrefectureCenter(prefecture) {
        const prefectureLocations = {
            '埼玉県': { lat: 35.8569, lng: 139.6489 },    // さいたま市
            '千葉県': { lat: 35.6074, lng: 140.1232 },    // 千葉市
            '東京都': { lat: 35.6895, lng: 139.6917 },    // 東京駅周辺
            '神奈川県': { lat: 35.4478, lng: 139.6425 }   // 横浜市
        };
        
        const location = prefectureLocations[prefecture];
        if (location && window.map) {
            // マップの中心とズームを更新
            window.map.setCenter(location);
            window.map.setZoom(10);
            
            // 既存のマーカーを削除
            if (marker) {
                marker.setMap(null);
            }
            
            marker = new google.maps.Marker({
                position: location,
                map: window.map,
                title: prefecture
            });
            
            // マップのタイトルを更新
            $('#mapContainer h3').text(`${prefecture}の地図`);
        }
    }
    
    // jQueryのイージング拡張
    $.easing.easeOutQuad = function(x, t, b, c, d) {
        return -c * (t /= d) * (t - 2) + b;
    };
});
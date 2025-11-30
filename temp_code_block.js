// モバイル専用詳細コメント生成（確実表示）
function generateMobileDetailedComment(score, type, key) {
    console.log('🔥 モバイル専用フォールバック関数実行: ', score, type, key);

    // 具体的な現状を取得
    let specificStatus = '問題が検出されました';
    if (detailedAnalysisData && detailedAnalysisData[key]) {
        const data = detailedAnalysisData[key];
        specificStatus = generateSpecificCurrentStatus(key, data, score);
    }

    // 具体的現状を使用した詳細コメント
    const mobileComments = {
        'ballPosition': `<strong>現状:</strong> ${specificStatus}<br><strong>理想:</strong> クラブに適した位置に置くことが大切です`,
        'forwardLean': `<strong>現状:</strong> ${specificStatus}<br><strong>理想:</strong> クラブが短くなるほど深くなり、ウエッジで最も深くなります。`,
        'stance': `<strong>現状:</strong> ${specificStatus}<br><strong>理想:</strong> ドライバーは肩幅より少し広め（約1.2倍）、その他は肩幅が理想です`,
        'headPosition': `<strong>現状:</strong> ${specificStatus}<br><strong>理想:</strong> 頭の位置はドライバー以外はセンター、ドライバーはセンターより少し右が理想です`,
        'handPosition': `<strong>現状:</strong> ${specificStatus}<br><strong>理想:</strong> 左太ももの内側が理想です`,
        'weight': `<strong>現状:</strong> ${specificStatus}<br><strong>理想:</strong> アイアンは左右均等、ドライバーは正面からの時、右足に6割・左足に4割が理想です`,
        'handBodyDistance': `<strong>現状:</strong> ${specificStatus}<br><strong>理想:</strong> 適度な間隔を保つことが大切です`,
        'frontBackBalance': `<strong>現状:</strong> ${specificStatus}<br><strong>理想:</strong> 前後のバランスは、センターもしくはややつま先寄りが理想です`,
        'bodyDirection': `<strong>現状:</strong> ${specificStatus}<br><strong>理想:</strong> 目標方向と平行が理想です`,
        'backCurvature': `<strong>現状:</strong> ${specificStatus}<br><strong>理想:</strong> 自然なS字カーブが理想です`
    };

    const comment = mobileComments[key] || `<strong>現状:</strong> ${specificStatus}<br><strong>理想:</strong> 正しいフォームが重要です`;
    console.log('📱 モバイル用コメント生成完了: ', comment.substring(0, 30) + '...');
    return comment;
}

function generateSpecificCurrentStatus(analysisKey, data, score) {
    if (!data) return 'データ不足';

    let status = '';
    switch (analysisKey) {
        case 'ballPosition':
            if (data.ratio !== undefined) {
                const dir = data.ratio < 0.5 ? '右' : '左';
                status = `ボール位置がやや${dir}寄りです`;
            }
            break;
        case 'stance':
            if (data.ratio !== undefined) {
                status = data.ratio > 1.2 ? 'スタンスが広すぎます' : 'スタンスが狭すぎます';
            }
            break;
        case 'headPosition':
            if (data.deviation !== undefined) {
                status = Math.abs(data.deviation) > 0.1 ? '頭の位置がセンターからずれています' : '頭の位置は概ね良好です';
            }
            break;
        case 'handPosition':
            status = '手の位置が適正範囲から外れています';
            break;
        case 'weight':
            if (data.balance !== undefined) {
                status = data.balance > 0.6 ? '右足体重になりすぎています' : (data.balance < 0.4 ? '左足体重になりすぎています' : '体重配分は良好です');
            }
            break;
        case 'forwardLean':
            if (data.angle !== undefined) {
                status = `前傾角度が${Math.round(data.angle)}度です`;
            }
            break;
        case 'handBodyDistance':
            status = '手と体の距離が適切ではありません';
            break;
        case 'frontBackBalance':
            status = '前後のバランスが崩れています';
            break;
        case 'bodyDirection':
            status = '体の向きが目標方向とずれています';
            break;
        case 'backCurvature':
            status = '背中のラインが崩れています';
            break;
        default:
            status = '改善の余地があります';
    }
    return status;
}

function generateDetailedLowScoreComment(score, type, key) {
    return generateMobileDetailedComment(score, type, key);
}

function displayDetailedResults(scores) {
    const grid = document.getElementById('scoreFeedbackGrid');
    const viewType = document.getElementById('viewSelect').value;

    // 視点に応じたスコア項目とラベルを動的に設定
    let scoreItems = [];

    if (viewType === 'front') {
        scoreItems = [
            { label: '🎯 ボール位置', value: scores.ballPosition },
            { label: '🦵 スタンス幅', value: scores.stance },
            { label: '👤 頭の位置', value: scores.headPosition },
            { label: '🤚 手の位置', value: scores.handPosition },
            { label: '⚖️ 体重配分', value: scores.weight }
        ];
    } else {
        // rear
        scoreItems = [
            { label: '⬇️ 前傾角度', value: scores.forwardLean },
            { label: '📏 手と体の距離', value: scores.handBodyDistance },
            { label: '⚖️ 前後バランス', value: scores.frontBackBalance },
            { label: '🧭 体の向き', value: scores.bodyDirection },
            { label: '🔄 背中の曲がり具合', value: scores.backCurvature }
        ];
    }

    // 総合スコア計算
    const totalScore = Math.round(scoreItems.reduce((sum, item) => sum + item.value, 0) / scoreItems.length);

    console.log('詳細結果表示:', scores, '視点:', viewType);

    // MediaPipe使用時のステータス表示
    const analysisMethod = mediaPipeReady && currentResults && currentResults.poseLandmarks
        ? 'AI姿勢分析により高精度な診断を実行しました'
        : '基本分析モードで診断を実行しました';

    // スコア項目のHTML生成（分析キーを含む）
    let scoreItemsHTML = '';
    if (viewType === 'front') {
        scoreItemsHTML = `
                ${createDetailedScoreItem('🎯 ボール位置', scores.ballPosition, 'ballPosition')}
                ${createDetailedScoreItem('🦵 スタンス幅', scores.stance, 'stance')}
                ${createDetailedScoreItem('👤 頭の位置', scores.headPosition, 'headPosition')}
                ${createDetailedScoreItem('🤚 手の位置', scores.handPosition, 'handPosition')}
                ${createDetailedScoreItem('⚖️ 体重配分', scores.weight, 'weight')}
            `;
    } else {
        // rear
        scoreItemsHTML = `
                ${createDetailedScoreItem('⬇️ 前傾角度', scores.forwardLean, 'forwardLean')}
                ${createDetailedScoreItem('📏 手と体の距離', scores.handBodyDistance, 'handBodyDistance')}
                ${createDetailedScoreItem('⚖️ 前後バランス', scores.frontBackBalance, 'frontBackBalance')}
                ${createDetailedScoreItem('🧭 体の向き', scores.bodyDirection, 'bodyDirection')}
                ${createDetailedScoreItem('🔄 背中の曲がり具合', scores.backCurvature, 'backCurvature')}
            `;
    }

    grid.innerHTML = `
            <div class="score-item" style="grid-column: 1 / -1; background: #e8f5e8; border-left: 4px solid #28a745;">
                <p style="margin: 0; color: #155724; font-weight: bold;">
                    📊 ${analysisMethod}
                </p>
            </div>
            ${scoreItemsHTML}
            <div class="score-item" style="grid-column: 1 / -1; text-align: center; background: linear-gradient(45deg, #2E86AB, #A23B72); color: white; border: 3px solid #ffffff; box-shadow: 0 8px 25px rgba(0,0,0,0.3);">
                <h4 style="color: #FFFFFF; font-size: 1.6em; margin-bottom: 15px; text-shadow: 2px 2px 4px rgba(0,0,0,0.5);">
                    📊 総合スコア
                </h4>
                <div class="score-display" style="color: #FFFFFF; font-size: 3.5em; font-weight: bold; text-shadow: 3px 3px 6px rgba(0,0,0,0.7); margin: 20px 0;">
                    ${totalScore}点
                </div>
                <div class="feedback-text" style="color: #FFFFFF; font-size: 1.3em; margin-top: 20px; line-height: 1.5; text-shadow: 1px 1px 3px rgba(0,0,0,0.5); padding: 15px; background: rgba(255,255,255,0.1); border-radius: 10px;">
                    ${generateOverallComment(totalScore)}
                </div>
                <p style="margin-top: 15px; font-size: 1.3em; color: #FFFFFF; text-shadow: 1px 1px 2px rgba(0,0,0,0.5);">
                    さらに効率よく上達したい方には、「正しいアドレス＆間違ったアドレスから出やすいミス」をまとめたPDFをLINE登録でプレゼントしています。この下の【LINE登録でプレゼント】からご登録ください。
                </p>
            </div>
        `;
}

function generateOverallComment(totalScore) {
    if (totalScore >= 90) {
        return '素晴らしいアドレスです！プロレベルの構えができています。この調子で練習を続けてください。';
    } else if (totalScore >= 80) {
        return 'とても良いアドレスです。上記の微調整でさらに向上できます。';
    } else if (totalScore >= 70) {
        return '基本的な部分は良好です。上記の改善点を意識して練習してください。';
    } else {
        return '改善の余地があります。上記の具体的なアドバイスに従って基本的なアドレスを見直してください。';
    }
}

// 詳細スコアアイテム作成（モバイル対応強化）
function createDetailedScoreItem(title, score, analysisKey) {
    console.log('🔄 createDetailedScoreItem実行: ', title, score, analysisKey);

    const scoreClass = score >= 90 ? 'score-90plus' :
        score >= 80 ? 'score-80plus' :
            score >= 70 ? 'score-70plus' : 'score-below70';

    // 90点以下で確実に詳細コメントを生成（スマホ対応）
    let detailedFeedback = '';
    if (score < 90) {
        console.log('📱 90点未満検出 - 詳細コメント強制生成: ', score);
        // 詳細分析データから具体的な現状を取得
        let specificStatus = '問題が検出されました';
        if (detailedAnalysisData && detailedAnalysisData[analysisKey]) {
            const data = detailedAnalysisData[analysisKey];
            specificStatus = generateSpecificCurrentStatus(analysisKey, data, score);
        }

        // なお具体文が得られない場合はカテゴリ別の方向指示を用意
        if (!specificStatus || specificStatus === '問題が検出されました') {
            if (analysisKey === 'ballPosition') {
                if (ballPosition) {
                    const dir = ballPosition.x < 0.5 ? '右' : '左';
                    specificStatus = `ボール位置がやや${dir}寄りです`;
                } else {
                    specificStatus = 'ボール位置の設定が必要です（画像上でタップ）';
                }
            } else if (analysisKey === 'stance') {
                specificStatus = score < 80 ? 'スタンスが広すぎます' : 'スタンスが狭すぎます';
            } else if (analysisKey === 'headPosition') {
                specificStatus = '頭の位置が両足のセンターからずれています';
            } else if (analysisKey === 'handPosition') {
                specificStatus = '手の位置が適正からずれています（左太もも内側が目安）';
            } else if (analysisKey === 'weight') {
                specificStatus = score < 80 ? '左足に寄りすぎです' : '右足に寄りすぎです';
            } else if (analysisKey === 'forwardLean') {
                specificStatus = score < 80 ? '前傾が浅すぎます' : '前傾が深すぎます';
            } else if (analysisKey === 'handBodyDistance') {
                specificStatus = score < 80 ? '手が体から遠すぎます' : '手が体に近すぎます';
            } else if (analysisKey === 'frontBackBalance') {
                specificStatus = score < 80 ? '重心がつま先寄りです' : '重心がかかと寄りです';
            } else if (analysisKey === 'bodyDirection') {
                specificStatus = '体の向きが目標からずれています';
            } else if (analysisKey === 'backCurvature') {
                specificStatus = '背中のカーブが不自然です';
            }
        }

        // 各カテゴリごとに具体的な現状を取得してコメントを生成
        const selectedClub = (document.getElementById('clubSelect') || {}).value || (detailedAnalysisData[analysisKey]?.club) || 'driver';
        const idealWeightText = selectedClub === 'driver' ? '右60%・左40%' : '左右均等（50:50）';

        const ideals = {
            ballPosition: 'ドライバーは左足かかと内側。FW/UTはドライバーよりボール1個分右。短いクラブほど徐々に右足寄り。8I〜SWは両足センター。',
            stance: 'ドライバーは肩幅より少し広め（約1.2倍）、その他は肩幅が理想。',
            headPosition: 'ドライバー以外はセンター、ドライバーはセンターより少し右。',
            handPosition: 'すべてのクラブで左足内もも（左太ももの内側）。',
            weight: `アイアンは左右均等、ドライバーは${idealWeightText}。`,
            forwardLean: 'クラブが短くなるほど深くなり、ウエッジで最も深くなります。',
            handBodyDistance: 'アイアンは肩の真下で拳1.5〜2個、ドライバーはそれより少し離す。',
            frontBackBalance: '前後のバランスは、センターもしくはややつま先寄りが理想。',
            bodyDirection: '肩と腰のラインが「かかとライン」と平行（スクエア）。',
            backCurvature: '自然なS字カーブが理想。',
            default: '正しいフォームが重要です。'
        };

        const idealText = ideals[analysisKey] || ideals.default;
        detailedFeedback = `<strong>現状:</strong> ${specificStatus}<br><strong>理想:</strong> ${idealText}`;
        console.log('✅ モバイル詳細コメント生成完了: ', detailedFeedback.substring(0, 30) + '...');
    } else {
        // 90点以上の場合
        detailedFeedback = `理想的な${title.replace(/🎯|🦵|👤|🤚|⚖️|⬇️|📏|🧭|🔄/g, '')}です。現在の設定で優れた結果が出ています。`;
        console.log('✅ 90点以上コメント生成完了');
    }

    return `
            <div class="score-item" style="margin-bottom: 15px; padding: 15px; background: #f8f9fa; border-radius: 10px;">
                <h4>${title}</h4>
                <div class="score-display ${scoreClass}">
                    ${score}点
                </div>
                <div class="feedback-text" style="display: block !important; visibility: visible !important; opacity: 1 !important; line-height: 1.8 !important; font-size: 15px !important; margin-top: 12px !important; padding: 10px !important; background-color: rgba(255, 255, 255, 0.9) !important; border-radius: 8px !important; border-left: 4px solid #007bff !important; color: #333 !important;">
                    ${detailedFeedback}
                </div>
            </div>
        `;
}

// MediaPipe初期化（モバイル対応強化版）
function initMediaPipe() {
    console.log('MediaPipe初期化開始...', {
        userAgent: navigator.userAgent,
        isMobile: /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent),
        windowWidth: window.innerWidth
    });

    return new Promise((resolve, reject) => {
        // モバイルデバイスの検出
        const isMobile = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth < 768;

        // MediaPipeライブラリの読み込み確認（要件緩和: Poseの存在のみ必須）
        const checkLibraries = () => {
            try {
                return (typeof Pose !== 'undefined');
            } catch (e) {
                console.warn('ライブラリ確認エラー:', e);
                return false;
            }
        };

        // モバイルの場合は待機時間を延長
        const maxAttempts = isMobile ? 150 : 60; // モバイル最大15秒に延長
        let attempts = 0;

        const checkInterval = setInterval(() => {
            attempts++;

            if (checkLibraries()) {
                clearInterval(checkInterval);

                try {
                    // 仕様書準拠: 固定CDNを使用
                    // Mediapipe Poseのコンストラクタ差異に耐える実装
                    const PoseNS = (typeof Pose !== 'undefined') ? Pose : undefined;
                    if (!PoseNS) throw new Error('Pose namespace not found');

                    if (typeof PoseNS.Pose === 'function') {
                        pose = new PoseNS.Pose({
                            locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/pose@0.5.1675469404/${file}`
                        });
                    } else if (typeof PoseNS === 'function') {
                        pose = new PoseNS({
                            locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/pose@0.5.1675469404/${file}`
                        });
                    } else {
                        throw new Error('Pose constructor not found');
                    }

                    // SAFE_MODEで軽量/通常切替
                    const options = {
                        modelComplexity: SAFE_MODE ? 0 : 1,
                        smoothLandmarks: true,
                        minDetectionConfidence: 0.5,
                        minTrackingConfidence: 0.5
                    };

                    console.log('MediaPipe設定:', options);
                    pose.setOptions(options);
                    pose.onResults(onPoseResults);

                    mediaPipeReady = true;
                    console.log('✅ MediaPipe初期化完了 - モバイル: ', isMobile);
                    resolve(true);

                } catch (error) {
                    console.error('MediaPipe初期化エラー:', error);
                    mediaPipeReady = false;
                    // モバイルでエラーの場合はフォールバックモード
                    if (isMobile) {
                        console.warn('モバイルフォールバックモード有効');
                    }
                    resolve(false);
                }

            } else if (attempts >= maxAttempts) {
                clearInterval(checkInterval);
                console.warn('MediaPipe初期化タイムアウト - 試行回数: ', attempts);
                mediaPipeReady = false;
                resolve(false);
            }

            // 進捗表示（モバイル用）
            if (attempts % 10 === 0) {
                console.log(`MediaPipe初期化中... ${attempts}/${maxAttempts}`);
            }
        }, 100);
    });
}

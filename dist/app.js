(function () {
  "use strict";

  const { strings, locations } = window.GAME_DATA;
  const app = document.getElementById("app");
  const scienceDialog = document.getElementById("science-dialog");
  const STORAGE_KEY = "artificial-mussel-preferences-v12";
  const SCENES = ["HOME", "INTRO", "RETRIEVE", "AWARD", "ALERT", "WHY", "LENS", "BUILD", "FLOW", "DEPLOY", "TIME", "LAB", "EVIDENCE", "DECISION", "EXPAND", "PLUME", "REPORT", "STORY", "COMPLETE"];
  const STORY_BEATS = 7;
  const STORY_BEAT_MS = 6000;
  let timer = null;
  let speechRun = 0;
  let speechVoices = [];
  let dragPayload = null;
  let lensDrag = null;
  let pointerDrag = null;
  let suppressClickUntil = 0;
  let narrationActive = false;
  let speechCanSkip = false;
  let speechSkipTimer = null;
  let speechFallbackTimer = null;
  let narrationAudio = null;
  const VOICE_ASSETS = window.VOICE_ASSETS || {};

  const HANT = {
    title: "人工青口出動！", subtitle: "藍灣海洋監測任務", role: "小小海洋工程師",
    briefTargetTitle: "海水裡，可能藏著看不見的線索", briefTargetBody: "這次要找的是水中的物質線索。海水看起來清澈，也要靠工具收集、交給實驗室分析。", briefCollectTitle: "先留下線索，再帶回分析", briefCollectBody: "人工青口不用電。它留在海中數星期，用內部材料收集線索，回收後才由實驗室讀出結果。", briefTargetLabel: "我們要找甚麼", briefCollectLabel: "怎樣留下線索", briefNext: "看看怎樣收集", briefOptional: "想多了解？打開科學圖鑑", briefDetailTitle: "更多物質線索（選讀）", briefDetailNote: "以下是環境科普例子，不代表同一種收集材料能監測所有物質。", realEarlyCaption: "這就是真實的人工青口", realEarlyNote: "接下來，你會製作它的遊戲模型。",
    homeTitle: "造一隻會替海水記日記的人工青口", homeLead: "親手組裝、放進海裡、帶回分析，再幫科學家決定下一步。", start: "接受藍灣任務", resume: "繼續任務", duration: "約 10 分鐘 · 適合小四至小五", uiLanguage: "介面", voiceLanguage: "語音", traditional: "繁中", simplified: "簡中", english: "English", mandarin: "普通話", cantonese: "粵語", voiceEnglish: "English", aiVoiceDisclosure: "固定女聲旁白 · AI 生成語音",
    back: "返回", home: "首頁", replay: "重聽", soundOn: "語音開啟", soundOff: "語音靜音", next: "繼續", mission: "任務", toolbox: "工具箱", samples: "樣本", collected: "已取得", locked: "等待回收",
    alertName: "藍灣的奇怪訊號", alertMission: "找出為甚麼需要長期監測", alertSpeaker: "研究站來訊", alert1: "河口曾出現奇怪的金屬訊號，但今天海水看起來很正常。", alert2: "只取一瓶水，只能看到那一刻，可能會錯過潮汐、暴雨或排放令金屬含量短暫升高或降低的變化。", alertQuestion: "有甚麼工具可以留在海裡，替我們記住幾星期的線索？", answerRadio: "拿起通訊器", alertReply: "我來造一隻人工青口！",
    lensName: "看不見的海水線索", lensMission: "用科學觀察鏡找線索", lensHint: "把觀察鏡拖到水樣上", lensFound: "找到了！海水看起來清澈，裡面仍可能有肉眼看不到的金屬。", heavyDefinition: "在這次任務中，「重金屬」是鉛、汞、鎘等金屬污染物的簡稱。它們可以天然存在，但人類活動也可能令環境中的含量升高。", lensMetal: "含量過高或接觸時間太長時，它們可能在生物體內累積，影響生長、活動、繁殖或神經系統。", metalScanTitle: "重金屬危害掃描", metalScanPrompt: "逐一按下 3 種金屬，看看它們可能怎樣影響生物。", metalPb: "鉛 Pb", metalHg: "汞 Hg", metalCd: "鎘 Cd", metalPbHarm: "鉛可以被貝類等水生生物吸收；含量過高時，可能影響生長和正常活動。", metalHgHarm: "某些形態的汞會在魚和貝類體內累積，還可能沿食物網增加，影響神經系統。", metalCdHarm: "水生生物長期接觸過量的鎘，生長、繁殖、發育和行為都可能受影響。", metalProgress: "已查看 {n}/3", metalReady: "3 種金屬已記錄，可以開始製作監測工具。", metalGuard: "記住：發現訊號 ≠ 已證明有危險。還要用儀器量度、和標準比較，並收集更多證據。", lensAction: "拖動觀察鏡", toBuild: "去工作台造工具",
    buildName: "研究站工作台", buildMission: "親手完成 AM-01", buildTitle: "把人工青口組裝起來", buildLead: "依次把三組部件放進發光的位置。點擊也可以安裝。", partCollector: "收集材料", partCollectorHelp: "它會慢慢留下水中的目標物質。", partGel: "凝膠＋人工海水", partGelHelp: "讓裝置內部保持適合監測的環境。", partCap: "帶孔保護蓋", partCapHelp: "讓海水進入，同時保護裝置。", install: "安裝", installed: "完成", wrongPart: "這個部件還未到。先跟著發光的編號組裝。", deviceReady: "AM-01 組裝完成！", chooseMark: "選一個標記，讓它成為你的人工青口。", markChosen: "這是你的 AM-01", toFlow: "放進測試水槽",
    flowName: "人工青口原理測試", flowMission: "看看海水和線索怎樣移動", flowTitle: "按下水流閥，看看裡面發生甚麼", flowStart: "開啟水流", flowRunning: "海水正在從小孔進入……", flowWater: "海水從小孔進入", flowCapture: "收集材料留下金屬線索", flowWait: "留在水中數星期，慢慢累積", flowNoPower: "不用電，也不會把污染清除", flowDone: "測試成功！現在把三隻人工青口帶到藍灣。", toMap: "前往藍灣",
    deployName: "藍灣部署行動", deployMission: "把三隻人工青口送到監測點", deployTitle: "先選工具箱裡的裝置，再點地圖位置", deployRiver: "AM-01 去河口：重新檢查異常訊號。", deployReserve: "AM-02 去保護區：建立一個比較地點。", deployThird: "AM-03 由你決定：港口還是外海？", riverQuestion: "異常訊號會再次出現嗎？", reserveQuestion: "和遠離河口的地點有甚麼差別？", harborQuestion: "港口記錄是否值得繼續核對？", offshoreQuestion: "較強訊號有沒有延伸到外海？", selectDeviceFirst: "先從工具箱選一隻人工青口。", wrongSite: "這一站要先完成指定的研究問題。", deployed: "部署完成", allDeployed: "三隻人工青口都在工作了！", toTime: "開始八星期監測",
    timeName: "八星期監測期", timeMission: "記錄事件，不急著下結論", timeTitle: "轉動時間輪，讓人工青口留在海中", week: "第 {n} 星期", turnWheel: "轉動時間輪", stormTitle: "現場記錄：暴雨令河口的水變渾", stormQuestion: "現在應該怎樣做？", stormRush: "立即宣布重金屬增加", stormRecord: "記錄暴雨，繼續等待檢測", stormWrong: "水變渾是觀察，不是重金屬增加的證明。把它寫進記錄，再等待分析。", stormGood: "記錄完成。人工青口會繼續收集，之後再用儀器分析。", weeksDone: "八星期完成，可以回收裝置了。", retrieve: "乘研究船回收",
    labName: "研究站分析室", labMission: "把三個樣本交給儀器", labTitle: "親手完成回收後的分析", labStepOpen: "轉開保護蓋", labStepExtract: "取出收集材料", labStepInsert: "放進分析儀", labScanning: "儀器正在量度重金屬訊號……", labResult: "分析完成", signalHigh: "較高", signalMedium: "中等", signalLow: "較低", nextSample: "分析下一個樣本", allResults: "三份調查檔案都印好了！", toEvidence: "帶到證據牆",
    evidenceName: "藍灣證據牆", evidenceMission: "把結果貼回地點並找出差別", evidenceTitle: "把三張貼紙放回正確的監測點", placeHint: "點擊貼紙，或把它拖到相同地點。", chooseHighest: "哪一個地點的訊號最高？請把磁圈放上去。", signalLegend: "訊號格只比較本次三個地點，不代表真實安全標準。", highestWrong: "再比較三張貼紙的訊號格數。", highestGood: "河口在這次任務中較高。這是一條線索，還不是污染來源的證明。", known: "我們知道", knownText: "這次不同地點的重金屬訊號有差別。", unknown: "我們還不知道", unknownText: "訊號的真正來源，以及其他時間是否相同。", toDecision: "制定下一步計劃",
    decisionName: "制定調查計劃", decisionMission: "提出有證據的下一步", decisionTitle: "哪一個計劃能幫科學家取得更多證據？", decisionDeclare: "立即宣布河口就是污染來源", decisionMoreHarbor: "繼續監測河口，並核對港口記錄", decisionMoreOffshore: "在河口和上游增加監測，縮小調查範圍", decisionStop: "已有三份結果，不用再調查", decisionWrongDeclare: "訊號較高不能單獨證明來源。科學家還需要更多地點和時間的證據。", decisionWrongStop: "三份結果指出了方向，但仍有問題未回答。", decisionGood: "好計劃！你用證據決定了下一步，而不是太早下結論。", completeMission: "提交調查計劃",
    completeName: "任務完成", completeMissionLabel: "藍灣小小監測員", completeTitle: "你完成了一次真正的海洋科學任務！", completeLead: "你造好人工青口、長期收集、用儀器分析、比較地點，再提出下一步調查。", takeaway1: "人工青口會長時間收集水中的金屬線索", takeaway2: "鉛、汞、鎘含量過高可能傷害海洋生物", takeaway3: "回收分析並比較地點，才能看見差別", takeaway4: "一份結果是線索，不是危險或來源的證明", realPhoto: "真實人工青口", scienceBook: "打開科學圖鑑", playAgain: "再執行一次任務", scienceTitle: "人工青口科學圖鑑", scienceBody: "真實裝置包括塑膠管、凝膠、人工海水、收集材料和帶孔保護蓋。科學家可以使用不同收集材料研究金屬或其他物質。", scienceMetal: "鉛、汞和鎘等金屬可以天然存在；當環境中的含量過高時，可能在生物體內累積並造成傷害。不同金屬、含量和形態帶來的影響並不相同。", scienceBoundary: "遊戲中的高、中、低是相對比較。真實研究還需要校準儀器、標準值和更多證據。"
  };

  const EN = {
    title: "Artificial Mussel: Action!", subtitle: "Blue Bay monitoring mission", role: "Junior ocean engineer",
    briefTargetTitle: "Clear water can hide clues", briefTargetBody: "We are looking for traces of substances in the water. Tools collect these clues, and a laboratory analyses them.", briefCollectTitle: "Collect clues, then bring them back", briefCollectBody: "An Artificial Mussel needs no power. Its material collects clues over several weeks at sea. The laboratory reads the results after retrieval.", briefTargetLabel: "What are we looking for?", briefCollectLabel: "How do we keep clues?", briefNext: "See how it collects", briefOptional: "Curious? Open the science guide", briefDetailTitle: "More substance clues (optional)", briefDetailNote: "These are environmental examples. One collection material cannot monitor every substance.", realEarlyCaption: "Meet the real Artificial Mussel", realEarlyNote: "Next, you will build its game model.",
    homeTitle: "Build an Artificial Mussel that remembers the sea", homeLead: "Build it, place it in the sea, analyse it in the lab, and help scientists choose their next step.", start: "Accept Blue Bay mission", resume: "Continue mission", duration: "About 10 minutes · Primary 4–5", uiLanguage: "Interface", voiceLanguage: "Voice", traditional: "繁中", simplified: "简中", english: "English", mandarin: "Mandarin", cantonese: "Cantonese", voiceEnglish: "English", aiVoiceDisclosure: "Consistent female narration · AI-generated voice",
    back: "Back", home: "Home", replay: "Replay", soundOn: "Narration on", soundOff: "Narration muted", next: "Continue", mission: "Mission", toolbox: "Toolbox", samples: "Samples", collected: "Collected", locked: "Waiting",
    alertName: "A strange signal in Blue Bay", alertMission: "Find out why long-term monitoring is needed", alertSpeaker: "Research station calling", alert1: "A strange metal signal appeared at the river mouth, but the water looks normal today.", alert2: "One bottle captures only one moment, so it may miss short-lived rises or falls in metal levels caused by tides, storms or discharges.", alertQuestion: "What tool could stay in the sea and remember several weeks of clues?", answerRadio: "Answer the radio", alertReply: "I will build an Artificial Mussel!",
    lensName: "Invisible clues in seawater", lensMission: "Use the science lens to find clues", lensHint: "Drag the science lens over the water sample", lensFound: "You found them! Clear-looking water may still contain metals our eyes cannot see.", heavyDefinition: "In this mission, heavy metals means metal pollutants such as lead, mercury and cadmium. They occur naturally, but human activity can raise their levels in the environment.", lensMetal: "At high levels or after long exposure, they may build up in organisms and affect growth, movement, reproduction or nervous systems.", metalScanTitle: "Heavy-metal impact scan", metalScanPrompt: "Open all three metal files to see how they may affect living things.", metalPb: "Lead Pb", metalHg: "Mercury Hg", metalCd: "Cadmium Cd", metalPbHarm: "Lead can be taken up by shellfish and other aquatic life. Too much may affect growth and normal activity.", metalHgHarm: "Some forms of mercury build up in fish and shellfish and can increase through food webs, affecting nervous systems.", metalCdHarm: "Long exposure to too much cadmium may affect aquatic animals' growth, reproduction, development and behaviour.", metalProgress: "Viewed {n}/3", metalReady: "All three metal files are recorded. You can build the monitoring tool.", metalGuard: "Remember: detecting a signal does not prove danger. Scientists must measure it, compare it with standards and collect more evidence.", lensAction: "Drag the science lens", toBuild: "Build the tool",
    buildName: "Research station workbench", buildMission: "Build AM-01", buildTitle: "Assemble the Artificial Mussel", buildLead: "Put the three parts into the glowing spaces in order. You can tap to install them too.", partCollector: "Collection material", partCollectorHelp: "It slowly keeps target substances from the water.", partGel: "Gel + artificial seawater", partGelHelp: "They keep the inside ready for monitoring.", partCap: "Protective caps with holes", partCapHelp: "They let seawater enter while protecting the device.", install: "Install", installed: "Done", wrongPart: "Not this part yet. Follow the glowing number.", deviceReady: "AM-01 is ready!", chooseMark: "Choose a mark to make this Artificial Mussel yours.", markChosen: "This is your AM-01", toFlow: "Test it in the water tank",
    flowName: "How the Artificial Mussel works", flowMission: "Watch seawater and clues move", flowTitle: "Open the water valve and look inside", flowStart: "Open water valve", flowRunning: "Seawater is entering through the holes…", flowWater: "Seawater enters through small holes", flowCapture: "Collection material keeps metal clues", flowWait: "Several weeks build a longer record", flowNoPower: "No electricity; it does not remove pollution", flowDone: "Test passed! Take three Artificial Mussels to Blue Bay.", toMap: "Go to Blue Bay",
    deployName: "Blue Bay deployment", deployMission: "Send three Artificial Mussels to monitoring sites", deployTitle: "Choose a device, then tap its location", deployRiver: "AM-01 to the river mouth: check the unusual signal again.", deployReserve: "AM-02 to the reserve: create a comparison site.", deployThird: "You decide AM-03: harbour or offshore?", riverQuestion: "Does the unusual signal appear again?", reserveQuestion: "How is it different from a site far from the river?", harborQuestion: "Should scientists check the harbour record?", offshoreQuestion: "Does the stronger signal reach offshore?", selectDeviceFirst: "Choose an Artificial Mussel from the toolbox first.", wrongSite: "Complete the current research question first.", deployed: "Deployed", allDeployed: "All three Artificial Mussels are working!", toTime: "Begin eight-week monitoring",
    timeName: "Eight-week monitoring", timeMission: "Record events without jumping to conclusions", timeTitle: "Turn the time wheel and leave the devices in the sea", week: "Week {n}", turnWheel: "Turn the time wheel", stormTitle: "Field note: a storm made the river cloudy", stormQuestion: "What should you do?", stormRush: "Announce that heavy metals increased", stormRecord: "Record the storm and wait for testing", stormWrong: "Cloudy water is an observation, not proof of more heavy metals. Record it and wait for analysis.", stormGood: "Note saved. The device keeps collecting, and instruments will test it later.", weeksDone: "Eight weeks are complete. Retrieve the devices.", retrieve: "Retrieve them by research boat",
    labName: "Research station laboratory", labMission: "Analyse three samples", labTitle: "Complete the steps after retrieval", labStepOpen: "Twist off the protective cap", labStepExtract: "Remove the collection material", labStepInsert: "Put it in the analyser", labScanning: "Measuring the heavy-metal signal…", labResult: "Analysis complete", signalHigh: "Higher", signalMedium: "Medium", signalLow: "Lower", nextSample: "Analyse next sample", allResults: "All three investigation files are ready!", toEvidence: "Take them to the evidence wall",
    evidenceName: "Blue Bay evidence wall", evidenceMission: "Return results to the map and find the difference", evidenceTitle: "Place each sticker at its monitoring site", placeHint: "Tap a sticker, or drag it to the matching place.", chooseHighest: "Which place has the highest signal? Put the magnetic ring on it.", signalLegend: "Signal blocks compare only these three sites; they are not real safety standards.", highestWrong: "Compare the number of signal blocks on all three stickers.", highestGood: "The river mouth is higher in this mission. It is a clue, not proof of a source.", known: "What we know", knownText: "Heavy-metal signals differ between locations in this mission.", unknown: "What we do not know", unknownText: "The true source, and whether other times are the same.", toDecision: "Make an investigation plan",
    decisionName: "Investigation plan", decisionMission: "Choose an evidence-based next step", decisionTitle: "Which plan will help scientists collect more evidence?", decisionDeclare: "Announce that the river mouth is the source", decisionMoreHarbor: "Keep monitoring the river and check the harbour record", decisionMoreOffshore: "Add monitoring at the river mouth and upstream", decisionStop: "Three results are enough; stop investigating", decisionWrongDeclare: "A higher signal alone cannot prove a source. Scientists need more places and times.", decisionWrongStop: "Three results show a direction, but questions remain.", decisionGood: "Good plan! You used evidence to choose the next step without jumping to a conclusion.", completeMission: "Submit investigation plan",
    completeName: "Mission complete", completeMissionLabel: "Junior Blue Bay monitor", completeTitle: "You completed a real marine-science mission!", completeLead: "You built an Artificial Mussel, collected over time, analysed samples, compared sites and chose the next investigation.", takeaway1: "An Artificial Mussel collects metal clues over time", takeaway2: "Too much lead, mercury or cadmium may harm marine life", takeaway3: "Lab analysis and site comparison reveal differences", takeaway4: "One result is a clue, not proof of danger or a source", realPhoto: "Real Artificial Mussel", scienceBook: "Open science notebook", playAgain: "Run mission again", scienceTitle: "Artificial Mussel science notebook", scienceBody: "A real device includes plastic tubing, gel, artificial seawater, collection material and protective caps with holes. Different collection materials can study metals or other substances.", scienceMetal: "Metals such as lead, mercury and cadmium occur naturally. At high environmental levels, they may build up in organisms and cause harm. Effects depend on the metal, amount and chemical form.", scienceBoundary: "High, medium and low are relative in this game. Real research also needs calibrated instruments, standards and more evidence."
  };

  Object.assign(HANT, {
    resume: "",
    progress: "任務進度", stageKnow: "認識", stageBuild: "製作", stageMonitor: "監測", stageAnalyse: "分析", stageDecide: "擴展",
    sampleProgress: "樣本 {n}/3", returnHome: "回到標題", homeConfirm: "確定回到標題頁嗎？本次任務進度會清除。",
    lensMission: "先找出看不見的海水線索", metalScanPrompt: "按下 3 種金屬，觀看它們在生物體內可能造成的影響。",
    impactDemo: "動畫放大示意", impactPb1: "鉛進入水生生物體內", impactPb2: "過量時，活動和生長可能受影響", impactHg1: "汞由浮游生物進入小魚", impactHg2: "沿食物網累積，可能影響神經系統", impactCd1: "鎘在長期接觸中累積", impactCd2: "過量時，發育和繁殖可能受影響",
    radioTitle: "人工青口也能追蹤放射性物質", radioIntro: "放射性物質會放出我們看不見的輻射，例如某些形態的鈾、鍶和銫。合適的收集材料可以留下它們的線索，再交給專門儀器量度。",
    radioMaterial: "不同目標要用合適材料", radioMeasure: "人工青口負責收集；實驗室儀器負責量度", radioSafety: "發現訊號不等於有危險，仍要比較標準和更多證據。", radioAction: "查看放射性物質線索", radioDone: "放射性物質資料已記錄，可以開始造工具。",
    buildLead: "依次安裝三組部件。點擊發光部件即可；完成後可點裝置上的標記，認識每個部件。", exploreParts: "點擊裝置上的標記認識部件", componentTube: "透明塑膠管", componentTubeHelp: "固定內部材料，也讓科學家看見裝置狀態。", componentWater: "凝膠與人工海水", componentWaterHelp: "讓裝置內部保持穩定、適合交換物質的環境。", componentCollector: "收集材料", componentCollectorHelp: "像一個線索捕手；不同材料會收集不同目標。", componentCap: "帶孔保護蓋", componentCapHelp: "小孔讓海水進出，同時保護內部材料。", componentHint: "部件說明",
    flowCapture: "收集材料吸附或交換水中的線索", flowScale: "動畫放大示意：真實物質肉眼未必看得見", materialMetal: "金屬：樹脂等材料", materialRadio: "部分放射性物質：需選合適材料", flowNoPower: "不用電；負責監測，不會把污染清除",
    deployTitle: "點擊發光地點，系統會自動放下一隻人工青口", deployMission: "把三隻人工青口送到監測點", deploying: "研究船正在前往……", autoDevice: "下一隻已準備好", chooseSite: "只要選擇監測地點",
    timeObservation0: "剛剛部署：收集材料仍很乾淨。", timeObservation2: "第 2 星期：開始留下少量、肉眼看不見的線索。", timeObservation4: "第 4 星期：線索繼續累積；記錄暴雨，但不能直接下結論。", timeObservation6: "第 6 星期：較長時間的記錄逐漸形成。", timeObservation8: "第 8 星期：長期記錄完成，可以回收分析。", clueCount: "累積線索",
    labMission: "分析三個地點的回收樣本", labTitle: "分析河口樣本", labCoach: "跟著發光位置：開蓋 → 取出收集材料 → 放入分析儀。", batchTitle: "河口樣本分析完成", batchExplain: "接下來讓儀器分析其餘兩份樣本。", batchAction: "分析其餘 2 份樣本", batchRunning: "儀器正在依次分析其餘樣本……", batchOne: "第 2 份：保護區樣本完成", batchTwo: "第 3 份：第三監測點樣本完成", fairCompare: "", allResults: "三份調查檔案都印好了！",
    evidenceMission: "把三張結果放回地圖並比較", scienceRadio: "放射性物質也可能看不見。科學家可按目標選擇不同收集材料，再用專門儀器量度；人工青口本身不會顯示危險程度。",
    takeaway1: "人工青口能用數星期收集金屬或放射性物質的線索", scienceBody: "真實裝置包括塑膠管、凝膠、人工海水、收集材料和帶孔保護蓋。海水進入後，目標物質會在合適的收集材料上累積；回收後才用實驗室儀器量度。",
    knowledgeTitle: "四份看不見的海水檔案", knowledgePrompt: "用箭嘴逐頁查看。四份檔案都看完，才開始製作監測工具。", knowledgeProgress: "第 {n} / 4 頁", knowledgeSeen: "已閱讀 {n}/4", knowledgePrev: "上一頁", knowledgeNext: "下一頁", knowledgeKey: "記住這個", knowledgeComplete: "四份檔案已閱讀，可以開始製作人工青口。",
    filePbTitle: "鉛 Pb｜可能影響活動與生長", filePbDefinition: "鉛是自然界存在的金屬，但工業、交通和其他人類活動可能令環境中的含量升高。", filePbKey: "海水看起來清澈，也可能含有肉眼看不見的鉛；要用儀器量度才知道含量。",
    fileHgTitle: "汞 Hg｜可能沿食物網累積", fileHgDefinition: "某些形態的汞會先進入浮游生物和小魚，再被較大的魚吃下。長期累積可能影響神經系統。", fileHgKey: "當一種生物被另一種生物吃下，汞也可能轉移到另一種生物體內。",
    fileCdTitle: "鎘 Cd｜長期接觸可能造成影響", fileCdDefinition: "水生生物長期接觸過量的鎘，生長、發育、繁殖和行為都可能受到影響。", fileCdKey: "鎘的傷害和接觸含量、接觸時間及生物種類都有關。",
    fileRadTitle: "放射性物質｜需要合適材料與專門儀器", fileRadDefinition: "某些形態的鈾、鍶和銫會放出看不見的輻射。人工青口可用合適材料收集線索，回收後再由專門儀器量度。", fileRadKey: "人工青口負責收集，不會自行判斷危險，也不會清除污染。",
    componentExploreProgress: "部件探索 {n}/4", componentExploreReady: "四個部件都認識了！現在替 AM-01 選一個標記。", componentExplorePrompt: "四個編號都在發光。逐一點擊，看看每個部件負責甚麼。",
    routeFromStation: "研究站碼頭 → 河口", routeFromRiver: "河口 → 保護區", routeFromReserve: "保護區 → 第三監測點", boatLaunching: "研究船沿調查路線出發", boatDropping: "到達監測點，正在放下人工青口",
    mapRegionTitle: "藍灣群島 · 第一監測區", mapRegionSubtitle: "虛構教學海圖",
    stormEarly: "現在回收河口裝置，提早分析", stormMove: "把保護區裝置移到河口，加強收集", stormKeep: "記錄暴雨；三個地點按原計劃完成相同監測時間", stormEarlyFeedback: "提早回收會令河口只監測四星期，不能和其他八星期樣本公平比較。", stormMoveFeedback: "移走保護區裝置，就失去原本的比較地點。先保持設計，再記錄暴雨。", stormGood: "好選擇！記錄暴雨，同時保持相同地點和監測時間，之後才能公平比較。",
    clueBoardTitle: "人工青口的海水日記", weekAction: "推進兩星期", stormChoiceHint: "三個方案都看似有用；想一想哪個能保留公平比較。",
    evidenceTitle: "把三份調查檔案釘回正確地點", placeHint: "拖動紙張到相同地點；點擊紙張也可以自動歸檔。", evidenceFile: "藍灣調查檔案", evidenceStamp: "儀器分析完成", evidenceFiled: "已釘到地圖", chooseHighest: "三份檔案都已釘好。哪一個地點的訊號較高？", evidenceReady: "三份檔案已歸位，現在比較訊號格。",
    decisionTitle: "下一步怎樣調查，才能保留比較又找到更多線索？", decisionDeclare: "在河口多放兩隻裝置，暫停其他地點", decisionMoreHarbor: "保留三個比較點，在河口上游加一點，並核對港口與暴雨記錄", decisionMoreOffshore: "保留三個比較點，在河口上游加一點，並繼續比較外海", decisionStop: "下個月只重測河口，其他地點先不監測", decisionWrongDeclare: "增加河口裝置看似更快，但失去其他地點後，就難以判斷差別是否只出現在河口。", decisionWrongStop: "只重測河口可以看到時間變化，卻失去了同一時間的地點比較。", decisionGood: "好計劃！你保留比較地點，又增加上游線索和事件記錄，能更有系統地縮小調查範圍。",
    playerSpeaking: "小小監測員報告", photoCap: "帶孔保護蓋", photoCollector: "內部收集材料", photoTube: "透明塑膠管",
    voiceSpeed: "朗讀速度", speedSlow: "慢 0.8×", speedNormal: "標準 1.0×", speedFast: "快 1.2×",
    speakingNow: "正在朗讀，聽完再繼續……", skipSpeech: "跳過朗讀", voiceUnavailable: "這部裝置未提供所選語音，已解除操作限制。",
    alertIncoming: "監測浮標傳來即時警報。拿起通訊器，聽聽研究站發現了甚麼。",
    alert1: "監測浮標剛剛把河口的一次異常金屬訊號傳回研究站。",
    alert2: "浮標負責即時量度和發出提醒；但一次警報不能告訴我們幾星期內發生過甚麼。",
    alertQuestion: "我們還需要一種留在海裡、長期收集線索的工具。",
    alertContinue: "認識兩種監測工具",
    whyName: "為甚麼叫人工青口", whyMission: "分清即時警報與長期收集",
    whyTitle: "它像青口一樣，長時間接觸海水",
    whyIntro: "真正的青口會不斷接觸和過濾周圍的海水。人工青口借用了這個概念，讓合適的材料在海中慢慢收集物質線索。",
    buoyRoleTitle: "監測浮標：即時傳訊", buoyRoleBody: "感應器量度當刻狀況，利用通訊設備把數據傳回研究站，異常時可以提醒人員。",
    musselRoleTitle: "人工青口：長期收集", musselRoleBody: "不用電、沒有通訊器、不會報警。它安靜地留在海裡數星期，回收後才由實驗室儀器量度。",
    roleRule: "記住：浮標負責『現在發生甚麼』；人工青口幫我們回看『這段時間留下了甚麼』。",
    whyAction: "尋找看不見的線索",
    buoyMapLabel: "即時監測浮標", buoySending: "傳送數據", musselQuietLabel: "人工青口：收集中，不傳訊",
    priorityTitle: "實驗室已整理三個地點的結果",
    priorityPrompt: "這些是實驗室分析打撈回來的人工青口後得到的資料，不是即時警報。",
    priorityProgress: "已安排 {n}/3", priorityCorrect: "判斷正確！下一個地點是哪裡？", priorityWrong: "先比較尚未安排地點的訊號格，選擇最高的一個。",
    priorityDone: "三個地點的結果已自動整理。它們指出值得追查的方向，但不能單獨證明污染來源。", followupTitle: "選擇下一輪深入調查方案",
    regionProgress: "進階完成 {n}/2", expandName: "群島監測網", expandMission: "完成進階調查，再看產品故事", expandTitle: "把藍灣的方法帶到更大的海域", expandLead: "接下來用有限裝置建立證據鏈，再看人工青口如何幫助調查，領取你的成果。", expandZoom: "鏡頭拉遠", expandBlueBay: "藍灣海域｜已完成", expandLocked: "等待調查", expandAction: "前往第一個進階海域",
    briefingStart: "我明白了，開始任務", taskStep: "任務 {n}/4", inspectFirst: "先查看地點用途，再決定是否部署。", briefEvent: "發生甚麼", briefTool: "使用工具", briefAction: "你要做甚麼", briefFinish: "完成條件",
    plumeName: "污染羽流追蹤", plumeMission: "沿水流選出四類關鍵證據", plumeTitle: "暴雨把一股異常水流沖進海灣", plumeLead: "較深色的水正從河口沿主水流移向魚群和保護區。你只有四隻人工青口，要找出它從哪裡進入、往哪裡移動、是否到達保護區，以及遠處海水原本的水平。", plumeEvent: "暴雨後，河口出現一股較深色的異常水流。", plumeTool: "四隻人工青口，負責長期收集線索。", plumeAction: "逐點查看能回答的問題，再選四個位置。", plumeFinishRule: "同時保留入口、下游、保護區和遠處背景證據。", plumeSource: "暴雨後的異常水流", plumeProtected: "魚群與保護區邊界", plumeEvidence: "證據完整度", plumeStart: "讓水流經過", plumeRetry: "重新部署", plumeRunning: "異常水流正沿主水流移動……", plumeGood: "A、B、D、E 形成完整證據鏈：入口、下游、保護區邊界和遠處背景都有記錄。", plumeWrong: "這組位置仍有一類問題沒有答案。", plumeDone: "新海域 A 已完成", plumeNext: "看看人工青口的故事", plumeBudget: "4 隻裝置 · 5 個候選位置", plumeChoose: "點一個地點，先看它能回答甚麼問題。", plumeDeploy: "部署到此", plumeRemove: "撤回此裝置", plumeNeedFour: "選滿四個位置後，才能讓水流經過。", plumeChain: "四類關鍵證據", plumeCNote: "C 位於回流區，並非沒有價值；但在只有四隻裝置時，它與 B 的下游資料較重複。D 的保護區風險和 E 的遠處背景更不可替代。", plumeSiteA: "A｜河口入口：異常剛進入海域時有多強？", plumeSiteB: "B｜主水流下游：異常是否沿水流移動？", plumeSiteC: "C｜回流區：異常會否局部滯留？這與 B 的資料較重複。", plumeSiteD: "D｜保護區邊界：魚群和敏感區域是否可能受影響？", plumeSiteE: "E｜遠處比較點：沒有經過主要羽流的海水原本是甚麼水平？", plumeMissingA: "缺少入口證據：我們不知道異常剛進入海域時有多強。", plumeMissingB: "缺少下游證據：我們不知道異常是否沿主水流移動。", plumeMissingD: "缺少保護區證據：我們還不知道異常是否到達魚群和保護區。", plumeMissingE: "缺少遠處背景：我們無法判斷較高訊號是否真的異常。",
    coopName: "警報與回收", coopMission: "選擇比較樣本並完成科學報告", coopTitle: "警報位置已確定 研究船還剩一個空位", coopLead: "研究船一定會回收 N 和 E 的人工青口。最後一個空位應該帶回哪個地點，才能判斷警報區是否真的較高？", coopEvent: "N 和 E 出現即時警報。", coopTool: "研究船可回收三份長期樣本。", coopAction: "替最後一個空位選擇比較樣本。", coopFinishRule: "用三份實驗室結果寫出不誇大的結論。", coopChoiceTitle: "最後一個空位帶回哪一份？", coopChoiceHint: "N、E 已確定回收，還需要一個能提供背景水平的位置。", coopChoiceW: "W｜遠處比較點", coopChoiceWHelp: "遠離警報區，可提供背景資料。", coopChoiceS: "S｜附近地點", coopChoiceSHelp: "同樣靠近警報區，資料較重複。", coopComparisonGood: "W 遠離警報區，可以幫助判斷 N 和 E 是否真的較高。", coopComparisonWrong: "N、E 和 S 都靠近警報區。我們仍不知道遠處海水原本是多少。", coopBoatRole: "研究船自動回收", coopRecoverHint: "研究船正沿安全路線回收 N、E 和 W 三份長期樣本", coopRecover: "已回收的人工青口", coopAnalysing: "實驗室正在讀取三份長期樣本……", coopReportReady: "三個地點的結果已經印出", coopStamp: "蓋上「實驗室確認」印章", coopStampLabel: "實驗室確認", coopEvidenceTitle: "把結果寫成科學報告", coopScienceBridge: "警報告訴我們去哪裡找，人工青口記錄那裡一段時間留下了甚麼。", coopNotLive: "這是實驗室分析打撈回來的人工青口後得到的資料，不是即時警報。", coopConclusionTitle: "哪一份報告最符合證據？", coopConclusionA: "N 最高，所以污染來源已經證明在 N。", coopConclusionB: "N 的累積訊號最高，值得繼續調查，但目前不能證明來源。", coopConclusionC: "三個地點結果不同，所以所有地點都很危險。", coopConclusionWrongA: "較高訊號是一條線索，不能單獨證明污染來源。", coopConclusionGood: "判斷穩健！你說清楚了證據，也保留了還不知道的部分。", coopConclusionWrongC: "相對高低不是真實安全標準，不能直接宣布所有地點危險。", coopGood: "證據報告完成！人工青口長期收集，回收後才由儀器讀出可比較的結果。", coopDone: "進階海域 B 已完成", coopNext: "生成我的調查報告", coopBegin: "我明白了，選擇比較樣本",
    reportName: "調查成果", reportMission: "整理我的人工青口調查報告", reportTitle: "人工青口海洋調查員報告", reportSubtitle: "這是你從組裝、部署到分析與判斷完成的成果。", reportCompleted: "我完成了", reportCompletedText: "親手組裝人工青口，完成長期部署、回收分析、地點比較，再提出下一步調查。", reportSites: "我的監測地點", reportFinding: "我發現了", reportFindingText: "河口的累積訊號較高，其他地點提供了比較背景。不同地點出現值得繼續調查的差異。", reportUnknown: "我不能確定", reportUnknownText: "一份較高結果不能單獨證明污染來源，也不能直接證明海洋生物正處於危險中。", reportNext: "我建議的下一步", reportNextHarbor: "保留原有比較點，在河口上游增加人工青口，並核對港口與暴雨記錄。", reportNextOffshore: "保留原有比較點，在河口和上游增加人工青口，繼續縮小調查範圍。", reportPraiseTitle: "今天，你真的像一位海洋科學家", reportPraiseBody: "你願意等待證據、保持公平比較，也沒有因為一個較高結果就急著下結論。這是科學家非常重要的本領。", reportContinue: "查看人工青口的真實能力",
    storyName: "產品故事", storyMission: "42 秒看懂人工青口的真實能力", storyProgress: "產品故事 {n}/7", storySkip: "跳過動畫", storyReplay: "重播 42 秒", storyContinue: "領取我的調查員徽章",
    storyBeat0Title: "一瓶水，只代表取水的那一刻", storyBeat0Body: "今天水面平靜，但單次取水看不見之後幾星期會發生甚麼。",
    storyBeat1Title: "短暫變化，可能在下一次取水前消失", storyBeat1Body: "暴雨帶來的物質可能很快移動；沒有長期記錄，重要線索容易被錯過。",
    storyBeat2Title: "人工青口留在海中，連續接觸海水", storyBeat2Body: "不用電，也不傳訊；它安靜工作數星期，保留部署期間累積的線索。",
    storyBeat3Title: "合適的收集材料，慢慢留下目標物質", storyBeat3Body: "科學家按研究目標選擇材料，可研究金屬及部分放射性物質。",
    storyBeat4Title: "打撈後，實驗室才把線索讀成資料", storyBeat4Body: "研究船回收裝置，再由儀器量度；人工青口本身不會判斷危險。",
    storyBeat5Title: "多個地點放在一起，差異才看得見", storyBeat5Body: "較高結果指出值得繼續調查的方向，不能單獨證明污染來源。",
    storyBeat6Title: "這就是把海洋變化留下來的人工青口", storyBeat6Body: "長期收集、多地點比較、實驗室分析，幫助科學家更早找到需要繼續研究和保護的區域。",
    storyBottle: "今天的一瓶水", storyBottleNow: "只看見這一刻", storyLongRecord: "人工青口｜連續數星期", storyNoRecord: "沒有長期記錄", storyClueMissed: "線索可能被錯過", storyWeek: "第 {n} 週", storyRetrieve: "研究船回收", storyLab: "實驗室分析", storyCompare: "比較三個地點", storyBoundary: "人工青口負責留下線索，不會清除污染，也不是即時警報器。",
    completeMissionLabel: "人工青口海洋調查員", completeTitle: "你讓海洋留下了可以研究的線索！", completeLead: "人工青口把長期收集、多地點比較和實驗室分析連成一套完整的監測方法。", productLongTitle: "長期收集", productLongBody: "在海中工作數星期，保留部署期間累積到的物質線索。", productNetworkTitle: "多地點比較", productNetworkBody: "多隻裝置組成監測網絡，幫助科學家看見地點差異。", productLabTitle: "實驗室分析", productLabBody: "裝置回收後由儀器量度，才形成可以比較的結果。", productRange: "科學家可按目標選擇合適材料，研究金屬及部分放射性物質，例如鈾、鍶和銫。", teamPraise: "科學家和研發團隊把複雜的海洋監測，變成一套可以長期部署、回收分析和多地點比較的工具。", badgeSkill1: "長期收集", badgeSkill2: "實驗室證據", badgeSkill3: "科學判斷", viewReport: "查看我的調查報告"
  });

  Object.assign(EN, {
    resume: "",
    progress: "Mission progress", stageKnow: "DISCOVER", stageBuild: "BUILD", stageMonitor: "MONITOR", stageAnalyse: "ANALYSE", stageDecide: "EXPAND",
    sampleProgress: "Samples {n}/3", returnHome: "Title page", homeConfirm: "Return to the title page? This mission progress will be cleared.",
    metalScanPrompt: "Open all three metal files and watch how they may affect living things.", impactDemo: "Magnified animation", impactPb1: "Lead enters an aquatic organism", impactPb2: "Too much may affect activity and growth", impactHg1: "Mercury moves from plankton to small fish", impactHg2: "It may build up through a food web and affect nerves", impactCd1: "Cadmium builds up during long exposure", impactCd2: "Too much may affect development and reproduction",
    radioTitle: "Artificial Mussels can also track radioactive substances", radioIntro: "Radioactive substances release radiation we cannot see, including some forms of uranium, strontium and caesium. A suitable collection material keeps their clues for specialist instruments to measure later.", radioMaterial: "Different targets need suitable materials", radioMeasure: "The Artificial Mussel collects; laboratory instruments measure", radioSafety: "A signal does not automatically mean danger. Compare standards and more evidence.", radioAction: "Open the radioactive-substance file", radioDone: "Radioactive-substance notes recorded. You can build the tool.",
    buildLead: "Install the three groups in order. Tap the glowing part; when finished, tap labels on the device to learn what each part does.", exploreParts: "Tap the labels to learn the parts", componentTube: "Clear plastic tube", componentTubeHelp: "It holds the inner materials and lets scientists inspect the device.", componentWater: "Gel and artificial seawater", componentWaterHelp: "They keep a stable environment for substances to exchange.", componentCollector: "Collection material", componentCollectorHelp: "It catches clues; different materials collect different targets.", componentCap: "Caps with holes", componentCapHelp: "Small holes let seawater through while protecting the inside.", componentHint: "Part guide",
    flowCapture: "Collection material adsorbs or exchanges clues from water", flowScale: "Magnified animation: real substances may be invisible", materialMetal: "Metals: resins and related materials", materialRadio: "Some radioactive substances need a suitable material", flowNoPower: "No electricity; it monitors but does not clean pollution",
    deployTitle: "Tap the glowing site; the next Artificial Mussel deploys automatically", deploying: "Research boat deploying…", autoDevice: "Next device ready", chooseSite: "Choose the monitoring site",
    timeObservation0: "Just deployed: the collection material is still clean.", timeObservation2: "Week 2: a few invisible clues are being retained.", timeObservation4: "Week 4: clues keep building up. Record the storm, but do not jump to a conclusion.", timeObservation6: "Week 6: a longer record is taking shape.", timeObservation8: "Week 8: the long-term record is ready for lab analysis.", clueCount: "Clues accumulated",
    labMission: "Analyse the samples from three sites", labTitle: "Analyse the river-mouth sample", labCoach: "Follow the glow: open the cap → remove the collector → place it in the analyser.", batchTitle: "River-mouth analysis complete", batchExplain: "Now let the instrument analyse the other two samples.", batchAction: "Analyse the other 2 samples", batchRunning: "The instrument is analysing the other samples in order…", batchOne: "Sample 2: reserve complete", batchTwo: "Sample 3: third site complete", fairCompare: "", allResults: "All three investigation files are ready!",
    evidenceMission: "Return three results to the map and compare", scienceRadio: "Radioactive substances may also be invisible. Scientists choose collection materials for the target and use specialist instruments after retrieval; an Artificial Mussel does not show danger by itself.", takeaway1: "Artificial Mussels collect clues about metals or radioactive substances over several weeks", scienceBody: "A real device contains a plastic tube, gel, artificial seawater, collection material and caps with holes. Seawater enters, target substances build up on a suitable material, and laboratory instruments measure them after retrieval.",
    knowledgeTitle: "Four invisible-water files", knowledgePrompt: "Use the arrows to inspect every file before building the monitor.", knowledgeProgress: "Page {n} / 4", knowledgeSeen: "Read {n}/4", knowledgePrev: "Previous", knowledgeNext: "Next", knowledgeKey: "Remember this", knowledgeComplete: "All four files are complete. You can build the Artificial Mussel.",
    filePbTitle: "Lead Pb | May affect activity and growth", filePbDefinition: "Lead occurs naturally, but industry, transport and other human activity can raise its level in the environment.", filePbKey: "Clear-looking seawater may still contain lead that our eyes cannot see; instruments are needed to measure how much is present.",
    fileHgTitle: "Mercury Hg | May build up through a food web", fileHgDefinition: "Some forms of mercury enter plankton and small fish, then move when larger fish eat them. Long-term build-up may affect nervous systems.", fileHgKey: "When one organism is eaten by another, mercury may transfer into the other organism's body.",
    fileCdTitle: "Cadmium Cd | Long exposure may cause harm", fileCdDefinition: "Long exposure to too much cadmium may affect aquatic organisms' growth, development, reproduction and behaviour.", fileCdKey: "Cadmium's effects depend on the amount, exposure time and kind of organism.",
    fileRadTitle: "Radioactive substances | Need suitable materials and instruments", fileRadDefinition: "Some forms of uranium, strontium and caesium emit invisible radiation. Suitable materials collect clues for specialist instruments to measure after retrieval.", fileRadKey: "The Artificial Mussel collects; it does not judge danger or remove pollution.",
    componentExploreProgress: "Parts explored {n}/4", componentExploreReady: "You know all four parts. Choose a mark for AM-01.", componentExplorePrompt: "All four numbers are glowing. Open each one to learn its job.",
    routeFromStation: "Research dock → river mouth", routeFromRiver: "River mouth → reserve", routeFromReserve: "Reserve → third site", boatLaunching: "Research boat following the survey route", boatDropping: "At the site: lowering the Artificial Mussel",
    mapRegionTitle: "BLUE BAY ARCHIPELAGO · ZONE 01", mapRegionSubtitle: "FICTIONAL LEARNING CHART",
    stormEarly: "Retrieve the river-mouth device now and analyse early", stormMove: "Move the reserve device to the river mouth", stormKeep: "Record the storm; keep all sites for the same monitoring time", stormEarlyFeedback: "Early retrieval gives the river sample only four weeks, so it cannot be fairly compared with eight-week samples.", stormMoveFeedback: "Moving the reserve device removes the comparison site. Keep the design and record the storm.", stormGood: "Good choice. Record the storm and keep the same sites and duration for a fair comparison.",
    clueBoardTitle: "The Artificial Mussel's sea diary", weekAction: "Advance two weeks", stormChoiceHint: "Each plan sounds useful. Which one preserves a fair comparison?",
    evidenceTitle: "Pin the three investigation files to their sites", placeHint: "Drag each paper to the matching site. You can also click to file it automatically.", evidenceFile: "Blue Bay investigation file", evidenceStamp: "Instrument analysis complete", evidenceFiled: "Pinned to map", chooseHighest: "All files are pinned. Which site has the higher signal?", evidenceReady: "The three files are in place. Compare their signal blocks.",
    decisionTitle: "Which next investigation keeps a comparison and finds more clues?", decisionDeclare: "Put two more devices at the river and pause other sites", decisionMoreHarbor: "Keep all comparison sites, add one upstream, and check harbour and storm records", decisionMoreOffshore: "Keep all comparison sites, add one upstream, and continue the offshore comparison", decisionStop: "Retest only the river next month and pause other sites", decisionWrongDeclare: "More river devices sound useful, but without other sites it is harder to tell whether the difference is unique to the river.", decisionWrongStop: "Retesting the river shows time change, but removes the same-time site comparison.", decisionGood: "Good plan. You keep comparison sites, add an upstream clue and use event records to narrow the investigation.",
    playerSpeaking: "Junior monitor's report", photoCap: "Caps with holes", photoCollector: "Collection material", photoTube: "Clear plastic tube",
    voiceSpeed: "Reading speed", speedSlow: "Slow 0.8×", speedNormal: "Normal 1.0×", speedFast: "Fast 1.2×",
    speakingNow: "Narration is playing. Listen before continuing…", skipSpeech: "Skip narration", voiceUnavailable: "The selected voice is unavailable on this device. Controls have been unlocked.",
    alertIncoming: "A monitoring buoy has sent a live alert. Pick up the communicator to hear what the station found.",
    alert1: "A monitoring buoy has just sent the station an unusual metal signal from the river mouth.",
    alert2: "The buoy measures the present moment and transmits alerts, but one alert cannot show what happened over several weeks.",
    alertQuestion: "We also need a tool that stays in the sea and gathers a longer record of clues.",
    alertContinue: "Meet the two monitoring tools",
    whyName: "Why is it an Artificial Mussel?", whyMission: "Separate live alerts from long-term collection",
    whyTitle: "It stays in contact with seawater, like a mussel",
    whyIntro: "A real mussel continually contacts and filters the water around it. An Artificial Mussel borrows that idea, using suitable material to collect chemical clues slowly in the sea.",
    buoyRoleTitle: "Monitoring buoy: live transmission", buoyRoleBody: "Sensors measure current conditions. Communications equipment sends data to the station and can alert staff to unusual readings.",
    musselRoleTitle: "Artificial Mussel: long-term collection", musselRoleBody: "It has no power, transmitter or alarm. It quietly stays in the sea for weeks, then laboratory instruments measure it after retrieval.",
    roleRule: "Remember: a buoy tells us what is happening now; an Artificial Mussel helps us look back at what accumulated over time.",
    whyAction: "Find the invisible clues",
    buoyMapLabel: "Live monitoring buoy", buoySending: "Sending data", musselQuietLabel: "Artificial Mussel: collecting, not transmitting",
    priorityTitle: "The laboratory has organised the three site results",
    priorityPrompt: "These data come from laboratory analysis of retrieved Artificial Mussels. They are not live alerts.",
    priorityProgress: "Ranked {n}/3", priorityCorrect: "Correct. Which site comes next?", priorityWrong: "Compare the signal blocks on the unranked sites and choose the highest one.",
    priorityDone: "The three site results are organised automatically. They point to a direction worth testing, but cannot prove a pollution source on their own.", followupTitle: "Choose the next investigation plan",
    regionProgress: "Advanced work {n}/2", expandName: "Archipelago network", expandMission: "Complete the investigation, then watch the product story", expandTitle: "Take the Blue Bay method into a wider sea", expandLead: "Build an evidence chain with a few devices, then see how Artificial Mussels help and collect your award.", expandZoom: "Zooming out", expandBlueBay: "BLUE BAY | COMPLETE", expandLocked: "Waiting", expandAction: "Enter the first advanced region",
    briefingStart: "I understand — start the mission", taskStep: "Step {n}/4", inspectFirst: "Inspect what each site can tell you before deploying.", briefEvent: "What happened", briefTool: "Tools", briefAction: "Your action", briefFinish: "Finish when",
    plumeName: "Pollution-plume tracking", plumeMission: "Choose four kinds of evidence along the current", plumeTitle: "Stormwater is carrying an unusual plume into the bay", plumeLead: "Darker water is moving from the river mouth toward fish and the reserve. With only four Artificial Mussels, find where it entered, where it moved, whether it reached the reserve, and the normal level far away.", plumeEvent: "After heavy rain, darker unusual water enters from the river mouth.", plumeTool: "Four Artificial Mussels that collect clues over time.", plumeAction: "Inspect each site, then choose four positions.", plumeFinishRule: "Keep evidence from the entry, downstream, reserve and distant background.", plumeSource: "Stormwater plume", plumeProtected: "Fish and reserve boundary", plumeEvidence: "Evidence completeness", plumeStart: "Let the plume pass", plumeRetry: "Redeploy", plumeRunning: "The unusual water is following the main current…", plumeGood: "A, B, D and E form a complete chain: entry, downstream, reserve boundary and distant background.", plumeWrong: "One important question still has no answer.", plumeDone: "New region A complete", plumeNext: "Watch the Artificial Mussel story", plumeBudget: "4 devices · 5 candidate sites", plumeChoose: "Tap a site to see which question it can answer.", plumeDeploy: "Deploy here", plumeRemove: "Remove this device", plumeNeedFour: "Choose four sites before the plume can pass.", plumeChain: "Four kinds of evidence", plumeCNote: "C is scientifically useful because it is an eddy, but with only four devices it overlaps with B's downstream evidence. D's reserve risk and E's distant background are harder to replace.", plumeSiteA: "A | River entry: how strong is the unusual signal as it enters?", plumeSiteB: "B | Main-current downstream: does the signal move with the current?", plumeSiteC: "C | Eddy: does the signal linger locally? This overlaps with B.", plumeSiteD: "D | Reserve boundary: might fish and the sensitive area be affected?", plumeSiteE: "E | Distant comparison: what is the background away from the main plume?", plumeMissingA: "Missing entry evidence: we do not know how strong the signal was as it entered.", plumeMissingB: "Missing downstream evidence: we do not know whether it followed the main current.", plumeMissingD: "Missing reserve evidence: we do not know whether it reached the fish and reserve.", plumeMissingE: "Missing distant background: we cannot judge whether a higher signal is truly unusual.",
    coopName: "Alert and retrieval", coopMission: "Choose a comparison sample and finish a scientific report", coopTitle: "The alert sites are known — the boat has one space left", coopLead: "The boat will retrieve Artificial Mussels from N and E. Which final site should fill the last space so we can judge whether the alert sites are truly higher?", coopEvent: "N and E show live alerts.", coopTool: "The research boat can retrieve three long-term samples.", coopAction: "Choose a comparison sample for the final space.", coopFinishRule: "Use the three laboratory results to write a careful conclusion.", coopChoiceTitle: "Which sample should fill the last space?", coopChoiceHint: "N and E are already included. Add a site that can show the background level.", coopChoiceW: "W | Distant comparison", coopChoiceWHelp: "Far from the alerts, it can provide background evidence.", coopChoiceS: "S | Nearby site", coopChoiceSHelp: "Also close to the alerts, so its evidence overlaps.", coopComparisonGood: "W is far from the alerts and can help us judge whether N and E are truly higher.", coopComparisonWrong: "N, E and S are all close to the alerts. We still do not know the level farther away.", coopBoatRole: "Automatic research-boat retrieval", coopRecoverHint: "The boat is following a safe route to retrieve long-term samples from N, E and W", coopRecover: "Retrieved Artificial Mussels", coopAnalysing: "The laboratory is reading the three long-term samples…", coopReportReady: "Results from three sites are printed", coopStamp: "Add the LAB CONFIRMED stamp", coopStampLabel: "LAB CONFIRMED", coopEvidenceTitle: "Turn the results into a scientific report", coopScienceBridge: "The alert tells us where to look; the Artificial Mussel records what accumulated there over time.", coopNotLive: "These data come from laboratory analysis of retrieved Artificial Mussels. They are not live alerts.", coopConclusionTitle: "Which report best matches the evidence?", coopConclusionA: "N is highest, so the pollution source is proven to be at N.", coopConclusionB: "N has the highest accumulated signal and deserves more study, but the source is not yet proven.", coopConclusionC: "The three sites differ, so every site is dangerous.", coopConclusionWrongA: "A higher signal is a clue; it cannot prove the pollution source by itself.", coopConclusionGood: "Careful conclusion! You stated the evidence and kept clear what remains unknown.", coopConclusionWrongC: "Relative levels are not safety standards, so they cannot prove every site is dangerous.", coopGood: "Evidence report complete! Artificial Mussels collect over time and instruments read comparable results only after retrieval.", coopDone: "Advanced region B complete", coopNext: "Generate my investigation report", coopBegin: "I understand — choose a comparison sample",
    reportName: "Investigation outcome", reportMission: "Organise my Artificial Mussel investigation report", reportTitle: "Artificial Mussel Ocean Investigator Report", reportSubtitle: "This is the result of your work from assembly and deployment to analysis and judgement.", reportCompleted: "What I completed", reportCompletedText: "I built an Artificial Mussel, completed long-term deployment, retrieval, laboratory analysis and site comparison, then proposed the next investigation.", reportSites: "My monitoring sites", reportFinding: "What I found", reportFindingText: "The river-mouth accumulated signal was higher and the other sites supplied comparison evidence. The site differences deserve more investigation.", reportUnknown: "What I cannot conclude", reportUnknownText: "One higher result cannot prove the pollution source or show by itself that marine life is currently in danger.", reportNext: "My recommended next step", reportNextHarbor: "Keep the comparison sites, add an Artificial Mussel upstream, and check harbour and storm records.", reportNextOffshore: "Keep the comparison sites and add Artificial Mussels at the river mouth and upstream to narrow the investigation.", reportPraiseTitle: "Today, you worked like a real marine scientist", reportPraiseBody: "You waited for evidence, kept a fair comparison and did not jump to a conclusion from one higher result. That is an important scientific skill.", reportContinue: "See what the real Artificial Mussel can do",
    storyName: "Product story", storyMission: "See the Artificial Mussel's real role in 42 seconds", storyProgress: "Product story {n}/7", storySkip: "Skip animation", storyReplay: "Replay 42 seconds", storyContinue: "Collect my investigator badge",
    storyBeat0Title: "One bottle shows only the sampling moment", storyBeat0Body: "The sea looks calm today, but one bottle cannot show what will happen over the following weeks.",
    storyBeat1Title: "A brief change may vanish before the next visit", storyBeat1Body: "Storm-borne substances may move quickly. Without a longer record, an important clue can be missed.",
    storyBeat2Title: "The Artificial Mussel stays in the sea", storyBeat2Body: "It needs no power and sends no signal. It quietly keeps clues that accumulate during several weeks of deployment.",
    storyBeat3Title: "The right collection material retains target substances", storyBeat3Body: "Scientists choose material for the research target, including metals and some radioactive substances.",
    storyBeat4Title: "Retrieval and laboratory instruments turn clues into data", storyBeat4Body: "A research boat retrieves the device and instruments measure it. The Artificial Mussel does not judge danger by itself.",
    storyBeat5Title: "Differences appear when several sites are compared", storyBeat5Body: "A higher result points to further investigation; it cannot prove the pollution source on its own.",
    storyBeat6Title: "This is how the Artificial Mussel remembers the sea", storyBeat6Body: "Long-term collection, multi-site comparison and laboratory analysis help scientists find areas that need more study and protection.",
    storyBottle: "One bottle today", storyBottleNow: "Only this moment", storyLongRecord: "Artificial Mussel | several weeks", storyNoRecord: "No long-term record", storyClueMissed: "The clue may be missed", storyWeek: "Week {n}", storyRetrieve: "Research-boat retrieval", storyLab: "Laboratory analysis", storyCompare: "Compare three sites", storyBoundary: "The Artificial Mussel retains clues. It does not remove pollution and is not a live alarm.",
    completeMissionLabel: "Artificial Mussel Ocean Investigator", completeTitle: "You helped the sea leave clues scientists can study!", completeLead: "Artificial Mussels connect long-term collection, comparison across sites and laboratory analysis into one monitoring method.", productLongTitle: "Long-term collection", productLongBody: "Works in the sea for weeks and keeps clues that accumulate during deployment.", productNetworkTitle: "Comparison across sites", productNetworkBody: "A network of devices helps scientists see differences between places.", productLabTitle: "Laboratory analysis", productLabBody: "Instruments measure the retrieved devices before the results can be compared.", productRange: "Scientists choose suitable materials for the target, including metals and some radioactive substances such as uranium, strontium and caesium.", teamPraise: "Scientists and developers turned complex marine monitoring into a tool that can stay in the sea, be retrieved for analysis and support comparisons across sites.", badgeSkill1: "Long-term collection", badgeSkill2: "Laboratory evidence", badgeSkill3: "Scientific judgement", viewReport: "View my investigation report"
  });

  Object.assign(HANT, {
    plumeLead: "較深色的水正沿主水流移動。你只有四隻人工青口：選出能看清入口、下游、保護區和遠處背景的四個位置。",
    plumeSiteC: "C｜回流區：異常會否局部滯留？",
    plumeChoose: "點選地點便會放置人工青口；再點一次可撤回。",
    plumeAction: "點選四個位置，讓人工青口留在海中收集線索。",
    inspectFirst: "點選四個位置，必要時可以撤回重選。",
    coopChoiceHint: "N、E 已確定回收。最後一份選哪裡，三份資料才更值得比較？",
    coopChoiceTitle: "找一個「警報區外」的比較點",
    coopMission: "找警報區外的比較點，再讀實驗室結果",
    coopChoiceHint: "N、E 都在警報區內。最後一份要放在警報區外，才能知道遠處海水原本留下多少線索。",
    coopChoiceW: "警報區外",
    coopChoiceWHelp: "在警報區外，可以作遠處比較。",
    coopChoiceS: "警報區內",
    coopChoiceSHelp: "仍在警報區內，會和 N、E 太相似。",
    coopAlertZone: "警報區｜N、E",
    coopOutsideZone: "警報區外",
    coopKnown: "已有：警報區內 N、E",
    coopNeed: "還缺：警報區外 1 份",
    coopStepOne: "第 1 步｜補上一個比較點",
    coopStepTwo: "第 2 步｜讀三份長期樣本",
    coopSideGoalTitle: "這一步要做甚麼？",
    coopSideGoalBody: "找一份來自警報區外的人工青口，和 N、E 作比較。",
    coopResultsLead: "比較三份人工青口後，我們只可以說哪一個較高，還不能直接證明來源或危險。",
    coopConclusionTitle: "看三份長期樣本，哪一句可以寫進報告？",
    coopWriteReport: "把這句寫入報告",
    coopConclusionA: "N 較高，污染來源已經確定。",
    coopConclusionB: "N 較高，來源未明，應繼續調查。",
    coopConclusionC: "各點不同，整片海域都很危險。"
  });
  Object.assign(EN, {
    plumeLead: "Darker water is moving along the main current. You have four Artificial Mussels: choose sites that show the entrance, downstream water, the reserve and a distant background.",
    plumeSiteC: "C | Backwater: could the signal remain here?",
    plumeChoose: "Tap a site to place a device; tap again to remove it.",
    plumeAction: "Choose four sites where the devices will stay and collect clues.",
    inspectFirst: "Choose four sites. You can remove and change them.",
    coopChoiceHint: "N and E are already being retrieved. Which final sample makes the three results more useful to compare?",
    coopChoiceTitle: "Find a comparison site outside the alert zone",
    coopMission: "Find an outside comparison, then read the laboratory results",
    coopChoiceHint: "N and E are inside the alert zone. The last sample must come from outside it, so we can compare with water farther away.",
    coopChoiceW: "Outside the alert zone",
    coopChoiceWHelp: "Outside the alert zone, so it gives a distant comparison.",
    coopChoiceS: "Inside the alert zone",
    coopChoiceSHelp: "Still inside the alert zone, so it is too similar to N and E.",
    coopAlertZone: "ALERT ZONE | N + E",
    coopOutsideZone: "OUTSIDE ALERT ZONE",
    coopKnown: "Have: N and E inside",
    coopNeed: "Need: one sample outside",
    coopStepOne: "STEP 1 | Add a comparison site",
    coopStepTwo: "STEP 2 | Read three long-term samples",
    coopSideGoalTitle: "What are you doing now?",
    coopSideGoalBody: "Find one Artificial Mussel outside the alert zone to compare with N and E.",
    coopResultsLead: "After comparing the three Artificial Mussels, we can say which is relatively higher. We still cannot prove the source or danger.",
    coopConclusionTitle: "Which sentence can these three long-term samples support?",
    coopWriteReport: "Add this sentence to my report",
    coopConclusionA: "N is higher, so its pollution source is proven.",
    coopConclusionB: "N is higher, but its source is unknown. Investigate more.",
    coopConclusionC: "Sites differ, so the whole sea is dangerous."
  });

  const SIMPLIFY = [["藍","蓝"],["灣","湾"],["監","监"],["測","测"],["任","任"],["務","务"],["隻","只"],["會","会"],["記","记"],["錄","录"],["裡","里"],["幾","几"],["變","变"],["麼","么"],["這","这"],["個","个"],["觀","观"],["鏡","镜"],["線","线"],["體","体"],["鉛","铅"],["鎘","镉"],["過","过"],["時","时"],["響","响"],["組","组"],["裝","装"],["來","来"],["臺","台"],["膠","胶"],["護","护"],["蓋","盖"],["讓","让"],["進","进"],["環","环"],["發","发"],["選","选"],["標","标"],["記","记"],["開","开"],["學","学"],["圖","图"],["將","将"],["與","与"],["較","较"],["區","区"],["對","对"],["處","处"],["訊","讯"],["點","点"],["還","还"],["實","实"],["驗","验"],["結","结"],["論","论"],["轉","转"],["輪","轮"],["場","场"],["應","应"],["樣","样"],["檢","检"],["儀","仪"],["號","号"],["證","证"],["據","据"],["牆","墙"],["擇","择"],["貼","贴"],["發","发"],["現","现"],["單","单"],["獨","独"],["劃","划"],["繼","继"],["續","续"],["並","并"],["範","范"],["圍","围"],["達","达"],["執","执"],["際","际"],["準","准"],["確","确"],["報","报"],["電","电"],["覺","觉"],["離","离"],["從","从"],["聲","声"],["態","态"],["門","门"],["為","为"],["帶","带"],["啟","启"],["長","长"],["間","间"],["無","无"],["質","质"],["價","价"],["庫","库"],["屬","属"],["遊","游"],["戲","戏"],["內","内"],["專","专"],["業","业"],["壓","压"],["縮","缩"],["頁","页"],["終","终"],["調","调"],["查","查"],["寫","写"],["說","说"],["東","东"],["養","养"],["錯","错"],["潔","洁"],["況","况"],["準","准"],["備","备"],["門","门"],["稱","称"],["類","类"],["積","积"],["傷","伤"],["經","经"],["統","统"],["種","种"],["掃","扫"],["製","制"],["繁","繁"],["為","为"],["險","险"]];
  SIMPLIFY.push(["認","认"],["識","识"],["鈾","铀"],["鍶","锶"],["銫","铯"],["輻","辐"],["餘","余"],["儘","尽"],["憶","忆"],["穩","稳"],["獲","获"],["親","亲"],["幫","帮"],["決","决"],["語","语"],["師","师"],["驟","骤"],["顯","显"],["導","导"],["領","领"],["數","数"],["濁","浊"],["機","机"],["讀","读"],["檔","档"],["儲","储"],["寬","宽"],["羅","罗"],["據","据"],["別","别"],["動","动"],["話","话"],["粵","粤"],["約","约"],["鐘","钟"],["適","适"],["簡","简"],["閱","阅"],["歸","归"],["釘","钉"],["紙","纸"],["員","员"],["隨","随"],["碼","码"]);
  Object.assign(HANT, { certSeries:"海洋探索系列 · 任務成果", certMission:"人工青口 · 藍灣調查", certTitle:"海洋調查員證書", certAward:"你親手製作人工青口，完成長期監測與實驗室分析，並用證據提出下一步調查。", certFooter:"保持好奇，讓每一個結論都有證據。", certReplay:"重看產品動畫", storyMission:"看看人工青口如何留下海洋線索", storyReplay:"重播動畫" });
  Object.assign(EN, { certSeries:"Ocean exploration · Mission achievement", certMission:"Artificial Mussel · Blue Bay", certTitle:"Ocean Investigator Certificate", certAward:"You built an Artificial Mussel, completed long-term monitoring and laboratory analysis, and used evidence to propose the next investigation.", certFooter:"Stay curious. Let evidence guide your conclusions.", certReplay:"Watch the product story again", storyMission:"See how Artificial Mussels retain ocean clues", storyReplay:"Replay animation" });
  Object.assign(HANT,{introName:"藍灣出了甚麼事？",intro0:"藍灣住著許多海洋生物。",intro1:"最近，研究員發現有些魚活動變慢。原因還不清楚。",intro2:"只在某一天取水，可能錯過其他時間的變化。",intro3:"你能造一個留在海裡數星期、替我們收集線索的工具嗎？",introStart:"開始製作人工青口",awardRetrieve:"回收",awardPraise:"你完成了製作、回收與分析，讓海洋留下可以研究的線索。"});
  Object.assign(EN,{introName:"What happened in Blue Bay?",intro0:"Blue Bay is home to many marine animals.",intro1:"Researchers noticed some fish moving more slowly. The cause is still unknown.",intro2:"Sampling on just one day may miss changes at other times.",intro3:"Can you build a tool that stays in the sea for weeks, collecting clues?",introStart:"Discover the Artificial Mussel",awardRetrieve:"RETRIEVE",awardPraise:"You built, retrieved and analysed a tool that helps the sea leave clues scientists can study."});
  function simplify(value) {
    if (typeof value !== "string") return value;
    let output = value.replaceAll("甚麼", "什么").replaceAll("介面", "界面").replaceAll("見", "见").replaceAll("鑑", "鉴");
    for (const [from, to] of SIMPLIFY) output = output.replaceAll(from, to);
    return output;
  }
  function getCopy() {
    if (state.uiLocale === "en") return EN;
    if (state.uiLocale === "zh-Hans") return Object.fromEntries(Object.entries(HANT).map(([key, value]) => [key, simplify(value)]));
    return HANT;
  }
  function base(key) {
    const table = strings[state.uiLocale] || strings.en;
    return table[key] ?? strings.en[key] ?? key;
  }
  function freshState(settings = {}) {
    return {
      version: 12, scene: "HOME", history: [],
      uiLocale: settings.uiLocale || "zh-Hant", voiceLocale: settings.voiceLocale || "zh-HK", voiceMuted: Boolean(settings.voiceMuted), voiceRate: Number(settings.voiceRate) || 1,
      radioAnswered: false,
      lensFound: false, knowledgePage: 0, knowledgeVisited: [],
      buildStep: 0, componentFocus: "", componentVisited: [], deviceMark: "", flowRunning: false, flowDone: false,
      deployments: [], deploymentAnimating: "", thirdSite: "", week: 0, stormHandled: false, stormFeedback: "",
      labPhase: "sealed", batchPhase: "", results: [], evidencePlaced: [], lastEvidencePlaced: "", highestSelected: false,
      priorityOrder: [], decision: "", feedback: "", hint: "",
      plumeBriefed: false, plumePhase: "setup", plumeFocus: "", plumePlacements: [], plumeComplete: false,
      introBeat: 0, reportSeen: false, storyBeat: 0, storyPlaying: false, storyComplete: false
    };
  }
  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || localStorage.getItem("artificial-mussel-preferences-v10") || localStorage.getItem("artificial-mussel-preferences-v9"));
      return freshState(saved || {});
    } catch (_) { return freshState(); }
  }
  let state = loadState();
  const qaScene = new URLSearchParams(location.search).get("qaScene");
  if (["127.0.0.1", "localhost"].includes(location.hostname) && SCENES.includes(qaScene)) {
    state = freshState({ uiLocale: state.uiLocale, voiceLocale: state.voiceLocale, voiceMuted: state.voiceMuted, voiceRate: state.voiceRate });
    state.scene = qaScene;
  }
  function copy() { return getCopy(); }
  function persist() { localStorage.setItem(STORAGE_KEY, JSON.stringify({ uiLocale: state.uiLocale, voiceLocale: state.voiceLocale, voiceMuted: state.voiceMuted, voiceRate: state.voiceRate })); }
  function loc(id) { return locations.find(item => item.id === id); }
  function locName(id) { return loc(id)?.names[state.uiLocale] || id; }
  function format(text, vars = {}) { let out = text; for (const [key, value] of Object.entries(vars)) out = out.replaceAll(`{${key}}`, String(value)); return out; }
  function signalLevel(id) { return id === "RIV" ? 3 : id === "HAR" ? 2 : 1; }
  function signalText(level) { const c = copy(); return level === 3 ? c.signalHigh : level === 2 ? c.signalMedium : c.signalLow; }
  function currentSampleId() { return state.deployments[0] || "RIV"; }
  function knowledgeFiles() {
    const c = copy();
    return [
      { code:"Pb", title:c.filePbTitle, body:c.filePbDefinition, key:c.filePbKey, visual:"lead" },
      { code:"Hg", title:c.fileHgTitle, body:c.fileHgDefinition, key:c.fileHgKey, visual:"mercury" },
      { code:"Cd", title:c.fileCdTitle, body:c.fileCdDefinition, key:c.fileCdKey, visual:"cadmium" },
      { code:"☢", title:c.fileRadTitle, body:c.fileRadDefinition, key:c.fileRadKey, visual:"radioactive" }
    ];
  }

  function sceneMeta() {
    const c = copy();
    const map = {
      INTRO:[c.introName,c.intro3], RETRIEVE:[c.retrieve,c.weeksDone], AWARD:[c.certTitle,c.completeMissionLabel], ALERT: [c.alertName, c.alertMission], WHY: [c.whyName, c.whyMission], LENS: [c.lensName, c.lensMission], BUILD: [c.buildName, c.buildMission], FLOW: [c.flowName, c.flowMission],
      DEPLOY: [c.deployName, c.deployMission], TIME: [c.timeName, c.timeMission], LAB: [c.labName, c.labMission], EVIDENCE: [c.evidenceName, c.evidenceMission],
      DECISION: [c.decisionName, c.decisionMission], EXPAND: [c.expandName, c.expandMission], PLUME: [c.plumeName, c.plumeMission],
      REPORT: [c.reportName, c.reportMission], STORY: [c.storyName, c.storyMission], COMPLETE: [c.completeName, c.completeMissionLabel]
    };
    return map[state.scene] || [c.title, c.subtitle];
  }
  function sampleCount() { return state.results.length; }
  function expansionCount() { return Number(state.plumeComplete) + Number(state.reportSeen); }
  function stageIndex() {
    const groups = [["INTRO","ALERT","WHY","LENS"],["BUILD","FLOW"],["DEPLOY","TIME","RETRIEVE"],["LAB","EVIDENCE"],["DECISION","EXPAND","PLUME","REPORT","STORY","AWARD","COMPLETE"]];
    return Math.max(0, groups.findIndex(group => group.includes(state.scene)));
  }

  function render() {
    const c = copy();
    document.documentElement.lang = state.uiLocale === "en" ? "en" : state.uiLocale;
    document.title = `${c.title} · ${sceneMeta()[0]}`;
    const home = state.scene === "HOME" || state.scene === "INTRO";
    app.innerHTML = `<div class="g3-shell ${home ? "is-home" : ""}">${home ? "" : renderHud()}<main id="game-screen" class="g3-screen scene-${state.scene.toLowerCase()}" tabindex="-1">${renderScene()}</main></div>`;
    document.getElementById("game-screen")?.focus({ preventScroll: true });
    syncNarrationGuard();
  }

  function renderHud() {
    const c = copy(); const [name, mission] = sceneMeta(); const currentStage = stageIndex();
    const stages = [c.stageKnow,c.stageBuild,c.stageMonitor,c.stageAnalyse,c.stageDecide];
    const expanding = ["EXPAND","PLUME","REPORT","STORY","AWARD","COMPLETE"].includes(state.scene);
    const count = expanding ? expansionCount() : sampleCount(); const progressText = format(expanding ? c.regionProgress : c.sampleProgress,{n:count});
    return `<header class="g3-hud"><div class="g3-brand"><span class="g3-logo">◎</span><div><strong>${c.title}</strong><small>${name}</small></div></div><div class="g3-center"><div class="g3-progress" aria-label="${c.progress}">${stages.map((label,index)=>{const done=index < currentStage || state.scene === "COMPLETE" && index === currentStage;return `<div class="${done ? "done" : index === currentStage ? "current" : ""}"><span>${done ? "✓" : index + 1}</span><strong>${label}</strong></div>`;}).join("")}</div><div class="g3-mission"><span>▣</span><div><small>${c.mission}</small><strong>${mission}</strong></div></div></div><div class="g3-samples" aria-label="${progressText}"><small>${progressText}</small><div>${(expanding ? [0,1] : [0,1,2]).map(i => `<span class="${i < count ? "filled" : ""}">${i < count ? "✓" : i + 1}</span>`).join("")}</div></div><div class="g3-tools"><button data-action="home" aria-label="${c.returnHome}">⌂</button><button data-action="back" aria-label="${c.back}">←</button><button data-action="voice-toggle" aria-label="${state.voiceMuted ? c.soundOff : c.soundOn}">${state.voiceMuted ? "🔇" : "🔊"}</button><button data-action="voice-replay" aria-label="${c.replay}">↻</button></div></header>`;
  }

  function renderScene() {
    switch (state.scene) {
      case "INTRO": return renderIntro(); case "RETRIEVE": return renderRetrieval(); case "AWARD": return renderAward(); case "HOME": return renderHome(); case "ALERT": return renderAlert(); case "WHY": return renderWhy(); case "LENS": return renderLens(); case "BUILD": return renderBuild();
      case "FLOW": return renderFlow(); case "DEPLOY": return renderDeploy(); case "TIME": return renderTime(); case "LAB": return renderLab();
      case "EVIDENCE": return renderEvidence(); case "DECISION": return renderDecision(); case "EXPAND": return renderExpand(); case "PLUME": return renderPlume();
      case "REPORT": return renderReport(); case "STORY": return renderProductStory(); case "COMPLETE": return renderCompleteV2(); default: return renderHome();
    }
  }
  function speechLine(key, text, tag = "p") { return `<${tag} class="speech-line" data-speech="${key}">${text}</${tag}>`; }
  function localeRadio(name, value, label, checked) { return `<label><input type="radio" name="${name}" value="${value}" ${checked ? "checked" : ""}><span>${label}</span></label>`; }

  function renderHome() {
    const c = copy();
    return `<section class="g3-home"><img src="assets/blue-bay-mission.png" alt="Blue Bay"><div class="home-tint"></div><div class="home-ticket"><span class="role-sticker">⚙ ${c.role}</span><h1>${c.homeTitle}</h1><p>${c.homeLead}</p><div class="verb-route"><span><b>1</b>${c.stageKnow}</span><i>→</i><span><b>2</b>${c.stageBuild}</span><i>→</i><span><b>3</b>${c.stageMonitor}</span><i>→</i><span><b>4</b>${c.stageAnalyse}</span><i>→</i><span><b>5</b>${c.stageDecide}</span></div><div class="home-settings"><fieldset><legend>${c.uiLanguage}</legend><div>${localeRadio("ui-locale", "zh-Hant", c.traditional, state.uiLocale === "zh-Hant")}${localeRadio("ui-locale", "zh-Hans", c.simplified, state.uiLocale === "zh-Hans")}${localeRadio("ui-locale", "en", c.english, state.uiLocale === "en")}</div></fieldset><fieldset><legend>${c.voiceLanguage}</legend><div>${localeRadio("voice-locale", "zh-CN", c.mandarin, state.voiceLocale === "zh-CN")}${localeRadio("voice-locale", "zh-HK", c.cantonese, state.voiceLocale === "zh-HK")}${localeRadio("voice-locale", "en-US", c.voiceEnglish, state.voiceLocale === "en-US")}</div><small class="ai-voice-note">${c.aiVoiceDisclosure}</small></fieldset><fieldset><legend>${c.voiceSpeed}</legend><div>${localeRadio("voice-rate", "0.8", c.speedSlow, state.voiceRate === .8)}${localeRadio("voice-rate", "1", c.speedNormal, state.voiceRate === 1)}${localeRadio("voice-rate", "1.2", c.speedFast, state.voiceRate === 1.2)}</div></fieldset></div><footer><small>${c.duration}</small><button class="game-button primary next-target" data-action="new-game">${c.start} →</button></footer></div></section>`;
  }

  function renderMentorBubble(speaker, lines, action = "") {
    return `<div class="mentor-wrap"><div class="mentor" aria-hidden="true"><span class="mentor-hair"></span><span class="mentor-face"><i class="eye left"></i><i class="eye right"></i><i class="mentor-mouth"></i></span><span class="mentor-body">◎</span></div><div class="speech-bubble"><strong>${speaker}</strong>${lines.map((line, index) => typeof line === "string" ? speechLine(index, line) : speechLine(line.key, line.text)).join("")}${action}</div></div>`;
  }

  function renderIntro() {
    const c=copy(), beat=state.introBeat;
    return `<section class="opening-film opening-${beat}"><img src="assets/blue-bay-mission.png" alt=""><div class="opening-shade"></div><div class="opening-symbol" aria-hidden="true">${["🐟","🐟  ?","▦  ?  ▦","◎"][beat]}</div><div class="film-tools"><button data-action="voice-toggle">${state.voiceMuted?"🔇":"🔊"}</button><button data-action="goto" data-scene="WHY">${c.storySkip}</button></div><div class="opening-caption"><small>${beat+1} / 4 · ${c.introName}</small>${speechLine("intro",c["intro"+beat],"h1")}<button class="game-button primary" data-action="intro-next">${beat===3?c.introStart:c.next} →</button></div></section>`;
  }
  function startIntro() {
    clearGameTimer(); render(); speak();
    const advance=()=>{if(state.scene!=="INTRO")return;if(narrationActive){timer=setTimeout(advance,250);return;}if(state.introBeat<3){state.introBeat++;startIntro();}};
    timer=setTimeout(advance,5000);
  }
  function renderRetrieval() {
    const c=copy(), sites=(state.deployments.length?state.deployments:["RIV","RES","HAR"]).map(locName);
    const params=new URLSearchParams({embedded:"1",lang:state.uiLocale,mark:state.deviceMark||"◎",sites:JSON.stringify(sites)});
    return `<iframe class="retrieval-frame" title="${c.retrieve}" src="salvage.html?${params}"></iframe>`;
  }
  function renderAward() {
    const c=copy();
    return `<section class="award-world"><div class="award-heading"><small>${c.certSeries}</small><h1>${c.completeMissionLabel}</h1><p>${c.reportPraiseTitle}</p></div><div class="award-medal"><span>${state.deviceMark||"◎"}</span><strong>BLUE BAY · AM</strong></div><div class="award-skills"><span>⚙<b>${c.stageBuild}</b></span><span>🚤<b>${c.awardRetrieve}</b></span><span>▥<b>${c.stageAnalyse}</b></span></div><p>${c.awardPraise}</p><div class="award-actions"><button class="game-button primary" data-action="goto" data-scene="REPORT">${c.viewReport}</button><button class="game-button secondary" data-action="report-finish">${c.certReplay}</button></div></section>`;
  }
  function renderAlert() {
    const c = copy();
    const lines = state.radioAnswered ? [{key:"alert-1",text:c.alert1},{key:"alert-2",text:c.alert2},{key:"alert-3",text:c.alertQuestion}] : [{key:"incoming",text:c.alertIncoming}];
    const action = state.radioAnswered ? `<button class="game-button primary next-target" data-action="goto" data-scene="WHY" data-narration-lock>${c.alertContinue} →</button>` : `<button class="game-button primary next-target radio-answer" data-action="answer-radio">📻 ${c.answerRadio}</button>`;
    return `<section class="world-scene alert-world"><img src="assets/blue-bay-mission.png" alt="Blue Bay research station"><div class="world-shade"></div><div class="alert-beacon"><span>!</span><i></i><i></i></div>${renderMentorBubble(c.alertSpeaker, lines, action)}<div class="radio-reply">${c.alertReply}</div></section>`;
  }

  function renderWhy() {
    const c = copy();
    return `<section class="why-world"><figure class="why-hero real-product-intro"><img src="assets/artificial-mussel-real.jpg" alt="${c.realEarlyCaption}"><figcaption><strong>${c.realEarlyCaption}</strong><span>${c.realEarlyNote}</span><button class="game-button secondary" data-action="open-science">${c.scienceBook}</button></figcaption></figure><article class="why-card">${speechLine("why-title",c.whyTitle,"h1")}${speechLine("why-intro",c.whyIntro)}<div class="role-compare"><section class="role-tool buoy-role"><div class="buoy-graphic"><span>⌁</span><i></i><b>)))</b></div><div>${speechLine("buoy-title",c.buoyRoleTitle,"h2")}${speechLine("buoy-body",c.buoyRoleBody)}</div></section><section class="role-tool mussel-role"><div class="mussel-graphic">◎<small>···</small></div><div>${speechLine("mussel-title",c.musselRoleTitle,"h2")}${speechLine("mussel-body",c.musselRoleBody)}</div></section></div>${speechLine("role-rule",c.roleRule,"strong")}<button class="game-button primary next-target" data-action="goto" data-scene="LENS" data-narration-lock>${c.whyAction} →</button></article></section>`;
  }

  function renderLens() {
    const c = copy();
    if (!state.lensFound) {
      return `<section class="world-scene lens-world"><div class="lab-wall"></div><div class="sample-table"><div class="sample-glass"><span>${state.uiLocale === "en" ? "SEAWATER" : "海水樣本"}</span><i></i><i></i><i></i><i></i></div><button class="science-lens next-target" data-action="lens" data-lens aria-label="${c.lensAction}"><span></span></button></div>${renderMentorBubble("🔎",[c.lensHint])}<div class="touch-hint">☝ ${c.lensAction}</div></section>`;
    }
    const page = Math.min(3,state.knowledgePage);
    const file = knowledgeFiles()[page];
    return `<section class="brief-learning substance-learning"><div class="brief-illustration"><strong class="substance-symbol">${file.code}</strong><div class="knowledge-visual ${file.visual}" aria-hidden="true"><span class="k-particles">• • •</span><span class="k-plankton">✦</span><span class="k-fish small"></span><span class="k-fish large"></span><span class="k-shell"></span><span class="k-collector">◎</span><span class="k-arrow">→</span><span class="k-scanner">▥</span></div></div><article class="brief-content"><small>${page+1} / 4</small>${speechLine("file-title",file.title,"h1")}${speechLine("file-body",file.body)}<div class="knowledge-key">${speechLine("file-key",file.key,"strong")}</div><div class="brief-actions">${page < 3 ? `<button class="game-button primary" data-action="knowledge-next">${c.knowledgeNext} →</button>` : `<button class="game-button primary" data-action="goto" data-scene="BUILD">${c.toBuild} →</button>`}${page ? `<button class="game-button secondary" data-action="knowledge-prev">${c.knowledgePrev}</button>` : ""}<button class="brief-optional" data-action="open-science">${c.briefOptional}</button></div></article></section>`;
  }

  function partCard(index, icon, title, help) {
    const c = copy(); const installed = state.buildStep > index; const current = state.buildStep === index;
    return `<button class="part-card ${installed ? "installed" : ""} ${current ? "current next-target" : ""}" data-action="install-part" data-part="${index}" draggable="${!installed}"><span>${installed ? "✓" : icon}</span><div><strong>${title}</strong><small>${help}</small></div><em>${installed ? c.installed : c.install}</em></button>`;
  }
  function renderDevice(large = false, forcedStep = null) {
    const displayStep = forcedStep ?? state.buildStep;
    const mark = state.deviceMark || ""; const interactive = state.scene === "BUILD" && state.buildStep >= 3;
    const hotspot = (id,label,klass) => { const seen=state.componentVisited.includes(id); return `<button class="component-hotspot ${klass} ${seen?"seen":"next-target"}" data-action="component-focus" data-component="${id}" aria-label="${label}">${seen?"✓":label}</button>`; };
    const collectorAction = interactive ? ` data-action="component-focus" data-component="collector" role="button" aria-label="${copy().componentCollector}"` : "";
    return `<div class="device-model ${large ? "large" : ""} step-${displayStep} ${interactive ? "interactive" : ""}"><div class="cap left"><i></i><i></i><i></i></div><div class="tube"><div class="gel"></div><div class="collector"${collectorAction}></div><span class="device-mark">${mark}</span></div><div class="cap right"><i></i><i></i><i></i></div>${interactive ? `${hotspot("cap","1","cap-hotspot")}${hotspot("tube","2","tube-hotspot")}${hotspot("water","3","water-hotspot")}${hotspot("collector","4","collector-hotspot")}` : ""}</div>`;
  }
  function renderBuild() {
    const c = copy(); const done = state.buildStep >= 3;
    const parts = { cap:[c.componentCap,c.componentCapHelp], tube:[c.componentTube,c.componentTubeHelp], water:[c.componentWater,c.componentWaterHelp], collector:[c.componentCollector,c.componentCollectorHelp] };
    const focused = parts[state.componentFocus]; const explored = state.componentVisited.length >= 4;
    return `<section class="workbench-world v5-build v6-build"><div class="pegboard"><span></span><span></span><span></span></div><div class="build-copy">${speechLine("build-lead",c.buildLead)}${state.hint ? `<div class="coach-hint" data-feedback>💡 ${state.hint}</div>` : ""}</div><div class="assembly-zone" data-drop="build"><div class="assembly-glow">${renderDevice(true)}</div>${done ? `<strong class="ready-label">✓ ${c.deviceReady}</strong><small class="explore-label ${explored?"complete":""}">${explored?c.componentExploreReady:c.componentExplorePrompt}</small>` : `<strong class="drop-label">${state.uiLocale === "en" ? "TAP OR DROP THE GLOWING PART" : "點擊或拖動發光部件"}</strong>`}</div><aside class="parts-tray">${speechLine("build-title",c.buildTitle,"h2")}${partCard(0,"●",c.partCollector,c.partCollectorHelp)}${partCard(1,"≈",c.partGel,c.partGelHelp)}${partCard(2,"•••",c.partCap,c.partCapHelp)}${done ? `<div class="component-progress"><span>${format(c.componentExploreProgress,{n:state.componentVisited.length})}</span>${[1,2,3,4].map((n,i)=>`<i class="${i<state.componentVisited.length?"seen":""}">${i<state.componentVisited.length?"✓":n}</i>`).join("")}</div><div class="component-guide ${focused?"has-focus":""}"><small>${focused?c.componentHint:c.exploreParts}</small><strong>${focused?focused[0]:c.componentExplorePrompt}</strong>${focused?`<p>${focused[1]}</p>`:""}</div>` : ""}</aside>${done && explored ? `<div class="mark-picker"><strong>${c.chooseMark}</strong><div><button data-action="choose-mark" data-mark="★" class="${!state.deviceMark ? "next-target" : ""}">★</button><button data-action="choose-mark" data-mark="≈">≈</button><button data-action="choose-mark" data-mark="🐚">🐚</button></div>${state.deviceMark ? `<p>${c.markChosen} ${state.deviceMark}</p><button class="game-button primary next-target" data-action="goto" data-scene="FLOW">${c.toFlow} →</button>` : ""}</div>` : ""}</section>`;
  }

  function renderFlow() {
    const c = copy();
    return `<section class="flow-world v6-flow ${state.flowRunning ? "running" : ""} ${state.flowDone ? "done" : ""}"><div class="tank"><div class="water-top"></div>${renderDevice(true)}<div class="flow-particles">${Array.from({length:14},(_,i)=>`<i style="--i:${i}"></i>`).join("")}</div><div class="captured-particles">${Array.from({length:12},(_,i)=>`<i style="--i:${i}"></i>`).join("")}</div><div class="fish one"></div><div class="fish two"></div><small class="scale-note">🔎 ${c.flowScale}</small></div><div class="flow-console">${speechLine("flow-title",c.flowTitle,"h2")}<button class="valve ${!state.flowRunning && !state.flowDone ? "next-target" : ""}" data-action="run-flow" data-narration-lock ${state.flowRunning || state.flowDone ? "disabled" : ""}><span>↻</span><strong>${state.flowRunning ? c.flowRunning : c.flowStart}</strong></button><div class="principle-path"><article class="${state.flowRunning || state.flowDone ? "on" : ""}"><b>1</b>${speechLine("flow-water",c.flowWater,"span")}</article><article class="${state.flowRunning || state.flowDone ? "on delay1" : ""}"><b>2</b>${speechLine("flow-capture",c.flowCapture,"span")}</article><article class="${state.flowDone ? "on" : ""}"><b>3</b>${speechLine("flow-wait",c.flowWait,"span")}</article><article class="${state.flowDone ? "on" : ""}"><b>4</b>${speechLine("flow-power",c.flowNoPower,"span")}</article></div>${state.flowDone ? `<div class="success-banner" data-feedback>✓ ${c.flowDone}</div><button class="game-button primary next-target" data-action="goto" data-scene="DEPLOY">${c.toMap} →</button>` : ""}</div></section>`;
  }

  function renderMapSites(mode = "deploy") {
    const c = copy(); const deployed = state.deployments;
    const expectedIndex = deployed.length;
    const firstUnplaced = state.results.find(result => !state.evidencePlaced.includes(result.id))?.id;
    const routePath = (klass,d) => `<path class="${klass}" d="${d}"/>`;
    const routes = `${deployed.includes("RIV") || state.deploymentAnimating === "RIV" ? routePath(state.deploymentAnimating === "RIV" ? "active" : "complete","M130 110 Q230 65 350 205") : ""}${deployed.includes("RES") || state.deploymentAnimating === "RES" ? routePath(state.deploymentAnimating === "RES" ? "active" : "complete","M350 205 Q570 65 790 165") : ""}${deployed.some(id=>["HAR","OFF"].includes(id)) || ["HAR","OFF"].includes(state.deploymentAnimating) ? routePath(state.deploymentAnimating ? "active" : "complete",(state.deploymentAnimating || deployed.find(id=>["HAR","OFF"].includes(id))) === "HAR" ? "M790 165 Q900 390 735 550" : "M790 165 Q485 395 155 550") : ""}`;
    const leg = expectedIndex + 1; const routeLabel = leg === 1 ? c.routeFromStation : leg === 2 ? c.routeFromRiver : c.routeFromReserve;
    const telemetry = `<svg class="telemetry-line" viewBox="0 0 1000 700" preserveAspectRatio="none" aria-hidden="true"><path d="M282 255 Q205 155 135 110"/></svg><div class="monitoring-buoy"><span>⌁</span><i></i><strong>${c.buoyMapLabel}</strong><small>${c.buoySending}</small></div><div class="quiet-monitor"><span>◎</span><small>${c.musselQuietLabel}</small></div>`;
    const mapArt = `<svg class="map-illustration" viewBox="0 0 1000 700" preserveAspectRatio="none" aria-hidden="true">
      <defs><pattern id="chart-grid" width="70" height="70" patternUnits="userSpaceOnUse"><path d="M70 0H0V70"/></pattern></defs>
      <rect class="chart-grid" width="1000" height="700"/>
      <g class="water-contours"><path d="M440 245c85-62 204-62 280-4s72 131-18 176-223 31-310-26"/><path d="M45 420c116-65 236-43 293 25s18 132-96 158"/><path d="M485 610c102-52 215-46 318 14"/></g>
      <path class="coast north-coast" d="M-30-20h535c-17 55-41 83-73 108-41 32-25 74-65 109-40 36-86 18-133 52-72 51-183 40-264 2z"/>
      <path class="coast reserve-island" d="M684 72c42-42 138-45 197-8 50 31 56 89 22 130-38 47-127 66-192 31-57-31-68-108-27-153z"/>
      <path class="coast south-coast" d="M525 720c-11-82 18-151 73-190 65-46 131-30 197-60 76-34 167-19 235 30v220z"/>
      <path class="coast offshore-islet" d="M60 531c29-39 98-58 149-31 44 24 49 75 16 108-39 40-120 42-161 5-25-23-27-53-4-82z"/>
      <path class="river-bank" d="M321-12c-6 58-5 105 18 143 12 21 14 47 7 75"/>
      <path class="river-water" d="M321-12c-6 58-5 105 18 143 12 21 14 47 7 75"/>
      <g class="map-doodle station-doodle" transform="translate(80 74)"><path d="M0 32h112M15 32V9h55v23M79 32V0h20v32"/><path d="M25 9V0h35v9"/></g>
      <g class="map-doodle forest-doodle" transform="translate(735 92)"><path d="M15 48V31m34 17V23m38 25V28"/><circle cx="15" cy="20" r="19"/><circle cx="49" cy="13" r="23"/><circle cx="87" cy="17" r="20"/></g>
      <g class="map-doodle harbour-doodle" transform="translate(690 557)"><path d="M0 55h116M18 55V15h72v40M33 15V0m42 15V0M14 30h80"/><path d="M112 18v37m0-37 20 15"/></g>
      <g class="map-doodle lighthouse-doodle" transform="translate(85 570)"><path d="M18 54h54L63 9H27zM23 9h44M31 0h28v9"/><path d="M0 54h92"/></g>
      <g class="reef-doodle" transform="translate(445 510)"><path d="M0 30c18-27 36-27 54 0s36 27 54 0 36-27 54 0"/><path d="M25 55c18-27 36-27 54 0s36 27 54 0"/></g>
      <g class="wave-doodles"><path d="M495 170q18-16 36 0t36 0M520 200q18-16 36 0t36 0M280 575q18-16 36 0t36 0M865 365q18-16 36 0t36 0"/></g>
    </svg>`;
    return `<div class="mission-map" data-map>${mapArt}<div class="map-board-title"><strong>${c.mapRegionTitle}</strong><small>${c.mapRegionSubtitle}</small></div><div class="map-compass" aria-hidden="true"><b>N</b><span>✦</span></div><svg class="survey-routes" viewBox="0 0 1000 700" preserveAspectRatio="none" aria-hidden="true">${routes}</svg>${telemetry}<span class="map-current m1">›</span><span class="map-current m2">›</span>${["RIV","RES","HAR","OFF"].map(id => {
      const isDone = deployed.includes(id); const expected = expectedIndex === 0 ? id === "RIV" : expectedIndex === 1 ? id === "RES" : expectedIndex === 2 ? ["HAR","OFF"].includes(id) : false;
      const result = state.results.find(item => item.id === id); const placed = state.evidencePlaced.includes(id);
      const dropTarget = mode === "evidence" && id === firstUnplaced;
      return `<button class="map-site site-${id.toLowerCase()} ${isDone ? "deployed" : ""} ${expected && mode === "deploy" ? "target next-target" : ""} ${placed ? "placed" : ""} ${dropTarget ? "drop-target" : ""} ${state.lastEvidencePlaced===id ? "just-pinned" : ""}" data-action="${mode === "deploy" ? "deploy-site" : "evidence-site"}" data-site="${id}" data-drop="${mode}" ${mode === "deploy" && (!expected || state.deploymentAnimating) ? "disabled" : ""}><span>${placed ? "📌" : isDone ? "✓" : loc(id)?.icon || "○"}</span><div><strong>${locName(id)}</strong>${mode === "deploy" && expected ? `<small>AM-0${expectedIndex+1}</small>` : ""}${result && placed ? `<small>${c.evidenceFiled} · ${signalText(result.level)}</small>` : ""}</div></button>`;
    }).join("")}${state.deploymentAnimating && mode === "deploy" ? `<div class="deployment-animation leg-${leg} to-${state.deploymentAnimating.toLowerCase()}"><div class="boat-unit"><span class="deploy-boat">🚤</span><i class="deploy-rope"></i><b>${state.deviceMark || "◎"}</b><i class="deploy-splash">◌</i></div><em><small>${routeLabel}</small>${c.boatLaunching}</em></div>` : ""}<div class="research-station"><span>⚓</span><strong>${locName("LAB")}</strong><small>${state.uiLocale==="en"?"RESEARCH DOCK":"研究站碼頭"}</small></div></div>`;
  }
  function renderDeploy() {
    const c = copy(); const next = state.deployments.length; const prompt = next === 0 ? c.deployRiver : next === 1 ? c.deployReserve : next === 2 ? c.deployThird : c.allDeployed;
    return `<section class="deploy-world">${renderMapSites("deploy")}<aside class="deploy-drawer"><h2>${c.deployTitle}</h2>${speechLine("deploy",prompt)}<div class="auto-deploy-note"><span>${state.deviceMark || "◎"}</span><div><small>${next < 3 ? c.autoDevice : c.allDeployed}</small><strong>${next < 3 ? `AM-0${next + 1}` : "✓ 3/3"}</strong><em>${next < 3 ? c.chooseSite : ""}</em></div></div><div class="device-crate status-only">${[0,1,2].map(i => `<div class="crate-device ${i < next ? "used" : i === next ? "current" : "locked"}"><span>${i < next ? "✓" : state.deviceMark || "◎"}</span><strong>AM-0${i + 1}</strong><small>${i < next ? c.deployed : i === next ? c.toolbox : "🔒"}</small></div>`).join("")}</div>${state.hint ? `<div class="coach-hint" data-feedback>💡 ${state.hint}</div>` : ""}${next >= 3 ? `<button class="game-button primary next-target" data-action="goto" data-scene="TIME">${c.toTime} →</button>` : ""}</aside></section>`;
  }

  function renderTime() {
    const c = copy(); const storm = state.week >= 4 && !state.stormHandled;
    const observation = c[`timeObservation${state.week}`] || c.timeObservation8;
    const dots = Math.min(12, Math.round(state.week * 1.5));
    return `<section class="time-world v6-time ${storm ? "storm" : ""} week-${state.week}"><div class="time-scene"><div class="sky-cycle"><span class="sun">☀</span><span class="moon">☾</span>${storm ? `<div class="rain"></div>` : ""}</div><div class="sea-cycle">${renderDevice(false)}<div class="time-clues">${Array.from({length:12},(_,i)=>`<i class="${i < dots ? "visible" : ""}" style="--i:${i}"></i>`).join("")}</div><div class="fish one"></div><div class="fish two"></div></div></div><aside class="time-dashboard"><div class="time-wheel" style="--progress:${state.week / 8}"><button class="${!storm && state.week < 8 ? "next-target" : ""}" data-action="advance-week" ${storm || state.week >= 8 ? "disabled" : ""}><span>${state.week}</span><small>/ 8</small></button><strong>${format(c.week,{n:state.week})}</strong><em>${c.weekAction}</em></div><div class="week-observation"><small>${c.clueBoardTitle}</small><div class="clue-meter"><b>${c.clueCount}</b><span>${Array.from({length:12},(_,i)=>`<i class="${i<dots?"on":""}"></i>`).join("")}</span><strong>${dots}/12</strong></div>${speechLine("time",observation)}</div>${storm ? `<div class="field-note"><span>🌧</span>${speechLine("storm-title",c.stormTitle,"h2")}${speechLine("storm-question",c.stormChoiceHint)}<div class="storm-options next-target-group"><button data-action="storm-choice" data-value="early"><b>A</b>${c.stormEarly}</button><button data-action="storm-choice" data-value="move"><b>B</b>${c.stormMove}</button><button data-action="storm-choice" data-value="record"><b>C</b>${c.stormKeep}</button></div>${state.stormFeedback ? `<div class="coach-hint ${state.stormFeedback===c.stormGood?"good":""}" data-feedback>${state.stormFeedback}</div>` : ""}</div>` : ""}${state.week >= 8 && state.stormHandled ? `<div class="weeks-complete"><strong>✓ ${c.weeksDone}</strong><button class="game-button primary next-target" data-action="goto" data-scene="RETRIEVE">🚤 ${c.retrieve}</button></div>` : ""}</aside></section>`;
  }

  function renderSignalBlocks(level) { return `<div class="signal-blocks">${[1,2,3].map(i => `<i class="${i <= level ? "on" : ""}"></i>`).join("")}</div>`; }
  function renderLab() {
    const c = copy(); const id = currentSampleId(); const level = signalLevel(id); const result = state.results.find(item => item.id === id); const batchDone = state.results.length >= 3;
    return `<section class="lab-world v6-lab"><div class="sample-rack">${state.deployments.map((site,index)=>{const done=state.results.some(item=>item.id===site);const active=index===0&&!result;return `<div class="rack-item ${active ? "current" : ""} ${done ? "done" : ""}"><span>${done ? "✓" : loc(site)?.icon}</span><strong>${locName(site)}</strong></div>`;}).join("")}</div><div class="lab-workspace"><div class="lab-bench"><div class="bench-label">${state.uiLocale==="en"?"SAMPLE WORKBENCH":"樣本工作台"}</div><div class="lab-device phase-${state.labPhase}"><button class="lab-cap ${state.labPhase === "sealed" ? "next-target" : ""}" data-action="lab-open" ${state.labPhase !== "sealed" ? "disabled" : ""}>•••</button><div class="lab-tube"><button class="lab-collector ${state.labPhase === "opened" ? "next-target" : ""}" data-action="lab-extract" ${state.labPhase !== "opened" ? "disabled" : ""}>●●●</button></div></div><div class="transfer-arrow">→</div><button class="analyser ${state.labPhase} ${state.labPhase === "extracted" ? "next-target" : ""}" data-action="lab-insert" ${state.labPhase !== "extracted" ? "disabled" : ""}><span class="scanner-line"></span><strong>${state.labPhase === "scanning" ? c.labScanning : c.labStepInsert}</strong></button>${state.batchPhase ? `<div class="batch-machine ${batchDone ? "done" : "running"}"><span class="batch-scan"></span><strong>${batchDone ? c.allResults : c.batchRunning}</strong><div>${state.deployments.slice(1).map((site,index)=>`<article class="${state.results.some(item=>item.id===site)?"done":""}"><span>${state.results.some(item=>item.id===site)?"✓":"…"}</span><b>${locName(site)}</b><small>${index===0?c.batchOne:c.batchTwo}</small></article>`).join("")}</div></div>` : ""}</div><aside class="lab-instructions">${speechLine("lab",c.labTitle,"h2")}<p class="lab-coach">${c.labCoach}</p><ol><li class="${["opened","extracted","scanning","result"].includes(state.labPhase) ? "done" : "current"}"><span>1</span>${c.labStepOpen}</li><li class="${["extracted","scanning","result"].includes(state.labPhase) ? "done" : state.labPhase === "opened" ? "current" : ""}"><span>2</span>${c.labStepExtract}</li><li class="${["result"].includes(state.labPhase) ? "done" : ["extracted","scanning"].includes(state.labPhase) ? "current" : ""}"><span>3</span>${c.labStepInsert}</li></ol>${state.labPhase === "result" || result ? `<div class="printed-result"><small>${c.labResult}</small><strong>${locName(id)}</strong>${renderSignalBlocks(level)}<b>${signalText(level)}</b></div><div class="analysis-summary"><strong>${c.batchTitle}</strong><p>${c.batchExplain}</p></div>${!state.batchPhase ? `<button class="game-button primary next-target" data-action="batch-analysis">${c.batchAction} →</button>` : batchDone ? `<div class="success-banner">✓ ${c.allResults}</div><button class="game-button primary next-target" data-action="goto" data-scene="EVIDENCE">${c.toEvidence} →</button>` : `<div class="batch-wait">⏳ ${c.batchRunning}</div>`}` : ""}</aside></div></section>`;
  }

  function evidenceCard(item) {
    const c = copy(); const placed = state.evidencePlaced.includes(item.id);
    const firstUnplaced = state.results.find(result => !state.evidencePlaced.includes(result.id))?.id;
    return `<button class="evidence-file ${placed ? "placed" : ""} ${!placed && firstUnplaced === item.id ? "next-target" : ""}" data-action="place-evidence" data-site="${item.id}" draggable="false" ${placed?"disabled":""}><span class="file-clip"></span><header><small>${c.evidenceFile}</small><b>AM-${item.id}</b></header><div class="file-place"><span>${loc(item.id)?.icon}</span><strong>${locName(item.id)}</strong></div><div class="file-result"><small>${c.evidenceStamp}</small>${renderSignalBlocks(item.level)}<b>${signalText(item.level)}</b></div><i>${placed?"✓":"↗"}</i></button>`;
  }
  function renderEvidence() {
    const c = copy(); const allPlaced = state.evidencePlaced.length >= 3;
    return `<section class="evidence-world v6-evidence"><div class="evidence-map-wrap">${renderMapSites("evidence")}${speechLine("evidence",allPlaced ? c.chooseHighest : c.evidenceTitle,"h2")}</div><aside class="evidence-tray ${allPlaced ? "is-ready" : ""} ${state.highestSelected ? "is-solved" : ""}"><div class="case-header"><span>🗂</span><div><small>${state.uiLocale==="en"?"CASE FILES":"調查檔案盤"}</small><p>${allPlaced ? c.evidenceReady : c.placeHint}</p></div></div><div class="signal-legend">▥ ${c.signalLegend}</div><div class="evidence-cards">${state.results.map(evidenceCard).join("")}</div>${allPlaced ? `<div class="compare-callout">${c.chooseHighest}</div><div class="magnet-choice next-target-group">${state.results.map(item => `<button data-action="select-highest" data-site="${item.id}" class="${state.highestSelected && item.id === "RIV" ? "chosen" : ""}"><span>${loc(item.id)?.icon}</span>${locName(item.id)}</button>`).join("")}</div>` : ""}${state.hint ? `<div class="coach-hint ${state.highestSelected?"good":""}" data-feedback>💡 ${state.hint}</div>` : ""}${state.highestSelected ? `<div class="known-unknown"><article><span>✓</span><div><small>${c.known}</small><strong>${c.knownText}</strong></div></article><article><span>?</span><div><small>${c.unknown}</small><strong>${c.unknownText}</strong></div></article></div><button class="game-button primary next-target" data-action="goto" data-scene="DECISION">${c.toDecision} →</button>` : ""}</aside></section>`;
  }

  function renderDecision() {
    const c = copy(); const recommended = state.thirdSite === "HAR" ? c.decisionMoreHarbor : c.decisionMoreOffshore;
    const orderedResults = [...state.results].sort((a,b) => b.level - a.level || a.id.localeCompare(b.id));
    const resultCards = orderedResults.map(item => `<article class="auto-result shape-${item.level >= 3 ? "high" : item.level === 2 ? "medium" : "low"}"><span>${loc(item.id)?.icon}</span><strong>${locName(item.id)}</strong><div>${renderSignalBlocks(item.level)}</div><small>${signalText(item.level)}</small></article>`).join("");
    const resultPanel = `<div class="evidence-board priority-summary auto-summary">${speechLine("priority-title",c.priorityTitle,"h2")}${speechLine("priority-prompt",c.priorityPrompt)}<div class="auto-results">${resultCards}</div><p class="auto-result-note">${c.priorityDone}</p><div class="known-unknown"><article><span>✓</span><div><small>${c.known}</small><strong>${c.knownText}</strong></div></article><article><span>?</span><div><small>${c.unknown}</small><strong>${c.unknownText}</strong></div></article></div></div>`;
    const planPanel = `<div class="plan-cards"><div class="plan-prompt speech-line" data-speech="plan">${c.followupTitle}</div><div class="plan-choice-group next-target-group"><button data-action="choose-plan" data-value="declare" class="${state.decision==="declare"?"selected wrong":""}"><span>A</span><strong>${c.decisionDeclare}</strong></button><button data-action="choose-plan" data-value="more" class="${state.decision==="more"?"selected good":""}"><span>B</span><strong>${recommended}</strong></button><button data-action="choose-plan" data-value="stop" class="${state.decision==="stop"?"selected wrong":""}"><span>C</span><strong>${c.decisionStop}</strong></button></div>${state.feedback ? `<div class="coach-hint ${state.decision === "more" ? "good" : ""}" data-feedback>${state.feedback}</div>` : ""}${state.decision === "more" ? `<button class="game-button primary next-target" data-action="goto" data-scene="EXPAND">${c.completeMission} →</button>` : ""}</div>`;
    return `<section class="decision-world v6-decision ranking-done auto-decision">${resultPanel}${planPanel}</section>`;
  }

  function renderRegionRibbon(active = "") {
    const blueBayShort = state.uiLocale === "en" ? "✓ Blue Bay" : state.uiLocale === "zh-Hans" ? "✓ 蓝湾" : "✓ 藍灣";
    const reportShort = state.uiLocale === "en" ? "REPORT" : state.uiLocale === "zh-Hans" ? "报告" : "報告";
    const regions = [
      { id:"A", label:"A", done:state.plumeComplete },
      { id:"REPORT", label:reportShort, done:state.reportSeen }
    ];
    return `<div class="region-ribbon"><span class="blue-bay-node">${blueBayShort}</span><i>→</i>${regions.map(region => `<span class="region-node ${region.done ? "done" : region.id===active ? "active" : ""}">${region.done ? "✓" : region.label}</span>`).join("<i>→</i>")}</div>`;
  }

  function renderBlueBayChart(compact = false) {
    const c = copy();
    return `<div class="blue-bay-chart chart-paper ${compact ? "compact" : ""}" aria-label="${c.mapRegionTitle}">
      <span class="chart-grid"></span><span class="bay-land west"></span><span class="bay-land reserve"></span><span class="bay-land harbour"></span><span class="bay-river"></span>
      <svg viewBox="0 0 620 520" aria-hidden="true"><path class="ship-route" d="M84 92 C175 125 190 205 255 250 C330 302 400 236 510 206"/><path class="ship-route" d="M255 250 C360 320 445 408 520 444"/><path class="current-route" d="M110 205 C205 245 275 230 350 278 C420 322 458 354 515 367"/><path class="coast-current" d="M130 385 C205 365 230 390 280 428"/></svg>
      <span class="station-label">⚓ <b>${state.uiLocale === "en" ? "Research station" : state.uiLocale === "zh-Hans" ? "研究站" : "研究站"}</b></span>
      <span class="bay-site river"><i>⌁</i><b>${locName("RIV")}</b><small>●●●</small></span>
      <span class="bay-site reserve"><i>♧</i><b>${locName("RES")}</b><small>●</small></span>
      <span class="bay-site offshore"><i>≈</i><b>${locName("OFF")}</b><small>●</small></span>
      <span class="bay-site harbour"><i>⚓</i><b>${locName("HAR")}</b><small>●●</small></span>
      <span class="chart-north">N ✦</span><span class="quiet-tag">◎ ${state.uiLocale === "en" ? "4 long-term sites" : state.uiLocale === "zh-Hans" ? "4 个长期监测点" : "4 個長期監測點"}</span>
    </div>`;
  }

  function renderExpand() {
    const c = copy();
    const reportLabel = state.uiLocale === "en" ? "REPORT" : state.uiLocale === "zh-Hans" ? "报告" : "報告";
    return `<section class="expand-world v8-chart-world"><div class="expand-maps"><article class="local-bay-card"><header><small>01</small><strong>${c.mapRegionTitle}</strong></header>${renderBlueBayChart(true)}<footer>✓ ${c.expandBlueBay}</footer></article><div class="zoom-bridge"><span>＋</span><strong>${c.expandZoom}</strong><i>→</i></div><article class="archipelago-card chart-paper"><span class="chart-grid"></span><span class="arch-land north-west"></span><span class="arch-land north-east"></span><span class="arch-land south-west"></span><span class="arch-land south-east"></span><span class="arch-islet i1"></span><span class="arch-islet i2"></span><span class="arch-islet i3"></span><svg viewBox="0 0 760 560" aria-hidden="true"><path class="ship-route" d="M352 275 C430 188 510 148 612 132"/><path class="ship-route" d="M344 290 C270 365 228 402 158 442"/><path class="current-route" d="M118 248 C260 180 422 206 625 312"/></svg><div class="blue-bay-region detailed"><span>✓</span><strong>${c.expandBlueBay}</strong><i></i><i></i><i></i><i></i></div><div class="region-marker region-a"><span>A</span><small>${c.expandLocked}</small></div><div class="region-marker region-c report-marker"><span>▤</span><small>${reportLabel}</small></div><span class="arch-title">${state.uiLocale === "en" ? "BLUE BAY ARCHIPELAGO" : state.uiLocale === "zh-Hans" ? "蓝湾群岛调查" : "藍灣群島調查"}</span><span class="chart-north">N ✦</span></article></div><aside class="expand-brief">${renderRegionRibbon()}${speechLine("expand-title",c.expandTitle,"h1")}${speechLine("expand-lead",c.expandLead)}<div class="expand-equation"><span>A</span><strong>${state.uiLocale === "en" ? "build an evidence network" : state.uiLocale === "zh-Hans" ? "建立证据网络" : "建立證據網絡"}</strong><i>→</i><span>▤</span><strong>${state.uiLocale === "en" ? "complete the report" : state.uiLocale === "zh-Hans" ? "完成调查报告" : "完成調查報告"}</strong></div><button class="game-button primary next-target" data-action="goto" data-scene="PLUME" data-narration-lock>${c.expandAction} →</button></aside></section>`;
  }

  function renderPlume() {
    const c = copy(); const selected = state.plumePlacements || []; const correct = ["A","B","D","E"];
    const running = state.plumePhase === "running"; const done = state.plumePhase === "done";
    const completedRoles = correct.filter(id => selected.includes(id)).length;
    const score = completedRoles * 25;
    const zones = [
      {id:"A",klass:"zone-a",icon:"◉",text:c.plumeSiteA},{id:"B",klass:"zone-b",icon:"≈",text:c.plumeSiteB},{id:"C",klass:"zone-c",icon:"↺",text:c.plumeSiteC},{id:"D",klass:"zone-d",icon:"♧",text:c.plumeSiteD},{id:"E",klass:"zone-e",icon:"○",text:c.plumeSiteE}
    ];
    const particles = Array.from({length:16},(_,index)=>`<i style="--i:${index};--x:${10 + (index*19)%60}%"></i>`).join("");
    const map = `<div class="game-map plume-map chart-paper ${!state.plumeBriefed?"briefing-story":""}"><span class="chart-grid"></span><header><span>⚠</span><strong>${c.plumeSource}</strong></header><span class="plume-coast left"></span><span class="plume-coast reserve"></span><span class="storm-cloud">☁<i></i><i></i><i></i></span><span class="river-plume"></span><span class="downstream-fish">🐟 🐟 🐟</span><svg viewBox="0 0 900 620" aria-hidden="true"><path class="current-route main" d="M58 138 C240 176 308 286 472 322 C635 358 685 448 834 478"/><path class="current-route eddy" d="M452 215 C610 126 746 172 716 282 C692 358 570 340 602 256"/><path class="ship-route" d="M122 492 C284 430 400 470 548 530"/></svg><div class="plume-stream">${particles}</div>${zones.map(zone => `<button class="plume-zone ${zone.klass} ${selected.includes(zone.id)?"selected":""} ${state.plumeFocus===zone.id?"focused":""}" data-action="plume-zone" data-zone="${zone.id}" ${state.plumePhase!=="setup"||!state.plumeBriefed?"disabled":""} aria-label="${zone.text}"><span>${selected.includes(zone.id) ? state.deviceMark || "◎" : zone.icon}</span><b>${zone.id}</b></button>`).join("")}<div class="protected-line"><span>♧</span>${c.plumeProtected}</div><div class="plume-legend"><span class="signal-dot"></span><small>${state.uiLocale === "en" ? "moving water" : state.uiLocale === "zh-Hans" ? "移动水流" : "移動水流"}</small><span class="device-dot">◎</span><small>${state.uiLocale === "en" ? "long-term clue" : state.uiLocale === "zh-Hans" ? "长期线索" : "長期線索"}</small></div></div>`;
    if (!state.plumeBriefed) return `<section class="island-game plume-game mission-briefing">${map}<aside class="island-panel briefing-panel">${renderRegionRibbon("A")}<span class="briefing-kicker">${c.plumeBudget}</span>${speechLine("plume-title",c.plumeTitle,"h1")}${speechLine("plume-lead",c.plumeLead)}<div class="plume-brief-cue"><span>◎</span><strong>${c.plumeAction}</strong></div><button class="game-button primary next-target" data-action="plume-brief" data-narration-lock>${c.briefingStart} →</button></aside></section>`;
    const focus = zones.find(zone=>zone.id===state.plumeFocus);
    return `<section class="island-game plume-game ${running ? "is-running" : ""} ${done ? "is-done" : ""}">${map}<aside class="island-panel">${renderRegionRibbon("A")}<div class="task-strip"><strong>${c.plumeBudget}</strong><small>${c.inspectFirst}</small></div>${!done ? `<div class="site-inspector ${focus?"has-focus":""}">${focus ? `<span>${focus.icon}</span><strong>${focus.text}</strong><button class="game-button ${selected.includes(focus.id)?"secondary":"primary"}" data-action="plume-toggle" data-zone="${focus.id}" ${state.plumePhase!=="setup"?"disabled":""}>${selected.includes(focus.id)?c.plumeRemove:c.plumeDeploy}</button>` : `<strong>${c.plumeChoose}</strong>`}</div>` : ""}<div class="evidence-gauge"><header><strong>${c.plumeEvidence}</strong><b>${running ? "…" : `${score}%`}</b></header><div><i style="width:${running?Math.max(25,score):score}%"></i></div><span>${[0,1,2,3].map(i=>`<i class="${i<completedRoles?"on":""}">${i<completedRoles?"✓":i+1}</i>`).join("")}</span></div>${running ? `<div class="game-running"><span></span><strong>${c.plumeRunning}</strong></div>` : ""}${state.feedback ? `<div class="coach-hint ${done?"good":""}" data-feedback>${state.feedback}</div>` : ""}${done ? `<div class="evidence-chain"><strong>${c.plumeChain}</strong><div><span>A</span><i>→</i><span>B</span><i>→</i><span>D</span><i>＋</i><span>E</span></div><p>${c.plumeCNote}</p></div>` : ""}<div class="island-actions">${state.plumePhase === "review" ? `<button class="game-button secondary" data-action="plume-retry">${c.plumeRetry}</button>` : ""}${state.plumePhase === "setup" ? `<small class="need-note">${c.plumeNeedFour}</small><button class="game-button primary" data-action="plume-start" ${selected.length!==4?"disabled":""}>${c.plumeStart} →</button>` : ""}${done ? `<div class="region-complete">✓ ${c.plumeDone}</div><button class="game-button primary next-target" data-action="goto" data-scene="STORY">${c.plumeNext} →</button>` : ""}</div></aside></section>`;
  }

  function renderReport() {
    const c = copy();
    const sites = state.deployments.length ? state.deployments.map(locName).join(" · ") : "—";
    const mark = state.deviceMark || "◎";
    const third = state.thirdSite === "HAR" ? c.reportNextHarbor : c.reportNextOffshore;
    const samples = state.results.length ? [...state.results].sort((a,b)=>b.level-a.level).map(item=>`<span class="report-sample"><b>${locName(item.id)}</b><i>${"●".repeat(item.level)}</i></span>`).join("") : `<span class="report-sample">—</span>`;
    return `<section class="ocean-certificate"><article class="certificate-paper"><header><span>OCEAN EXPLORERS</span><small>${c.certSeries}</small></header><div class="certificate-hero"><div><small>${c.certMission}</small><h1>${c.certTitle}</h1><p>${c.reportPraiseTitle}</p></div><div class="certificate-medal"><b>${mark}</b><span>AM</span></div></div><p class="certificate-award">${c.certAward}</p><div class="certificate-skills">${[c.badgeSkill1,c.badgeSkill2,c.badgeSkill3].map(label=>`<span>✓ ${label}</span>`).join("")}</div><div class="certificate-evidence"><div><small>${c.reportSites}</small><strong>${sites}</strong><div class="report-samples">${samples}</div></div><div><small>${c.reportNext}</small><strong>${third}</strong></div></div><footer><span>${c.certFooter}</span><b>BLUE BAY · AM</b></footer></article><nav class="certificate-actions"><button class="game-button secondary" data-action="report-finish">${c.certReplay}</button><button class="game-button secondary" data-action="open-science">${c.scienceBook}</button><button class="game-button primary" data-action="restart">${c.playAgain}</button></nav></section>`;
  }

  function renderProductStory() {
    const c = copy();
    const beat = Math.max(0,Math.min(STORY_BEATS - 1,state.storyBeat));
    const mark = state.deviceMark || "◎";
    const device = `<div class="story-device"><span></span><i>${mark}</i><b></b></div>`;
    const results = state.results.length ? [...state.results].sort((a,b)=>b.level-a.level) : [{id:"RIV",level:3},{id:"HAR",level:2},{id:"RES",level:1}];
    const resultCards = results.slice(0,3).map((item,index)=>`<article class="story-result result-${item.level}"><small>${locName(item.id)}</small><span>${"●".repeat(item.level)}</span><strong>${signalText(item.level)}</strong><i>${index===0?"?":""}</i></article>`).join("");
    const visuals = [
      `<div class="story-sea calm"><div class="story-waterline"></div><div class="story-bottle"><b>🧪</b><span>${c.storyBottle}</span><small>${c.storyBottleNow}</small></div><div class="story-versus">VS</div><div class="story-long-device">${device}<span>${c.storyLongRecord}</span></div></div>`,
      `<div class="story-sea storm"><div class="story-cloud">☁<i>/////</i></div><div class="story-runoff"><span>Pb</span><span>Hg</span><span>Cd</span></div><div class="story-sample-gap"><b>🧪</b><strong>${c.storyNoRecord}</strong><small>${c.storyClueMissed}</small></div>${device}</div>`,
      `<div class="story-sea weeks"><div class="story-device-anchor">${device}<i></i></div><div class="story-week-track">${[1,2,4,6].map(n=>`<span><b>${n}</b><small>${format(c.storyWeek,{n})}</small></span>`).join("")}</div><div class="story-flow-lines"><i></i><i></i><i></i></div></div>`,
      `<div class="story-cutaway"><div class="story-cutaway-device"><span class="cut-cap"></span><div class="cut-tube"><i class="cut-collector"></i>${["Pb","Hg","Cd","U","Sr","Cs"].map((label,index)=>`<b style="--i:${index}">${label}</b>`).join("")}</div><span class="cut-cap"></span></div><div class="story-targets"><span>Pb</span><span>Hg</span><span>Cd</span><span>U</span><span>Sr</span><span>Cs</span></div></div>`,
      `<div class="story-lab-route"><div><span class="story-boat">🚤</span><strong>${c.storyRetrieve}</strong></div><i>→</i><div class="story-lab-box"><span>▣</span>${device}<strong>${c.storyLab}</strong></div><i>→</i><div class="story-data-sheet"><span>▥</span><b>DATA</b></div></div>`,
      `<div class="story-compare"><h2>${c.storyCompare}</h2><div class="story-results">${resultCards}</div><div class="story-investigate"><span>?</span><strong>${state.uiLocale==="en"?"Investigate next":"繼續調查"}</strong></div></div>`,
      `<div class="story-real"><div class="story-cartoon-device">${device}<span>→</span></div><figure><img src="assets/artificial-mussel-real.jpg" alt="${c.realPhoto}"><figcaption>${c.realPhoto}</figcaption></figure><div class="story-capabilities"><span>${c.productLongTitle}</span><span>${c.productNetworkTitle}</span><span>${c.productLabTitle}</span></div></div>`
    ];
    return `<section class="product-story beat-${beat}"><div class="story-visual">${visuals[beat]}</div><aside class="story-caption"><div class="story-progress"><small>${format(c.storyProgress,{n:beat+1})}</small><div>${Array.from({length:STORY_BEATS},(_,index)=>`<i class="${index<beat?"done":index===beat?"current":""}"></i>`).join("")}</div></div>${speechLine("story-caption",c[`storyBeat${beat}Title`],"h1")}${speechLine("story-body",c[`storyBeat${beat}Body`])}<div class="story-boundary">✓ ${c.storyBoundary}</div><div class="story-actions">${state.storyComplete?`<button class="game-button secondary" data-action="story-replay">↻ ${c.storyReplay}</button><button class="game-button primary next-target" data-action="story-continue">${c.storyContinue} →</button>`:`<button class="game-button secondary" data-action="story-skip">${c.storySkip}</button>`}</div></aside></section>`;
  }

  function renderCompleteV2() {
    const c = copy();
    const mark = state.deviceMark || "◎";
    return `<section class="complete-world product-ending"><div class="real-device-photo"><div class="photo-frame"><img src="assets/artificial-mussel-real.jpg" alt="${c.realPhoto}"><span class="photo-callout cap-callout">${c.photoCap}</span><span class="photo-callout tube-callout">${c.photoTube}</span><span class="photo-callout collector-callout">${c.photoCollector}</span></div><b>${c.realPhoto}</b></div><div class="mission-complete"><span class="medal">${mark} ${c.completeMissionLabel}</span>${speechLine("complete-title",c.completeTitle,"h1")}${speechLine("complete-lead",c.completeLead,"p")}<div class="product-abilities"><article><span>①</span><div><strong>${c.productLongTitle}</strong><p>${c.productLongBody}</p></div></article><article><span>②</span><div><strong>${c.productNetworkTitle}</strong><p>${c.productNetworkBody}</p></div></article><article><span>③</span><div><strong>${c.productLabTitle}</strong><p>${c.productLabBody}</p></div></article></div><p class="product-range">${c.productRange}</p><div class="team-praise">${c.teamPraise}</div><div class="complete-actions"><button class="game-button secondary" data-action="goto" data-scene="REPORT">${c.viewReport}</button><button class="game-button secondary" data-action="open-science">${c.scienceBook}</button><button class="game-button primary" data-action="restart">${c.playAgain}</button></div></div></section>`;
  }

  function narration() {
    const c = copy();
    if (state.scene === "INTRO") return [{key:"intro",text:c["intro"+state.introBeat]}];
    if (state.scene === "ALERT") return state.radioAnswered ? [{key:"alert-1",audioKey:"alert1",text:c.alert1},{key:"alert-2",audioKey:"alert2",text:c.alert2},{key:"alert-3",audioKey:"alertQuestion",text:c.alertQuestion}] : [];
    if (state.scene === "WHY") return [{key:"why-title",audioKey:"whyTitle",text:c.whyTitle},{key:"why-intro",audioKey:"whyIntro",text:c.whyIntro},{key:"buoy-title",audioKey:"buoyRoleTitle",text:c.buoyRoleTitle},{key:"buoy-body",audioKey:"buoyRoleBody",text:c.buoyRoleBody},{key:"mussel-title",audioKey:"musselRoleTitle",text:c.musselRoleTitle},{key:"mussel-body",audioKey:"musselRoleBody",text:c.musselRoleBody},{key:"role-rule",audioKey:"roleRule",text:c.roleRule}];
    if (state.scene === "LENS") {
      if (!state.lensFound) return [{key:0,audioKey:"lensHint",text:c.lensHint}];
      const page = Math.min(3,state.knowledgePage);
      const file = knowledgeFiles()[page];
      const prefix = ["filePb","fileHg","fileCd","fileRad"][page];
      return [{key:"file-title",audioKey:prefix+"Title",text:file.title},{key:"file-body",audioKey:prefix+"Definition",text:file.body},{key:"file-key",audioKey:prefix+"Key",text:file.key}];
    }
    if (state.scene === "BUILD") return [{key:"build-title",audioKey:"buildTitle",text:c.buildTitle},{key:"build-lead",audioKey:"buildLead",text:c.buildLead}];
    if (state.scene === "FLOW") return state.flowDone ? [] : [{key:"flow-title",audioKey:"flowTitle",text:c.flowTitle},{key:"flow-water",audioKey:"flowWater",text:c.flowWater},{key:"flow-capture",audioKey:"flowCapture",text:c.flowCapture},{key:"flow-wait",audioKey:"flowWait",text:c.flowWait},{key:"flow-power",audioKey:"flowNoPower",text:c.flowNoPower}];
    if (state.scene === "DEPLOY") { const keys=["deployRiver","deployReserve","deployThird","allDeployed"]; const key=keys[Math.min(3,state.deployments.length)]; return [{key:"deploy",audioKey:key,text:c[key]}]; }
    if (state.scene === "TIME") {
      if (state.week >= 4 && !state.stormHandled) return [{key:"storm-title",audioKey:"stormTitle",text:c.stormTitle},{key:"storm-question",audioKey:"stormChoiceHint",text:c.stormChoiceHint}];
      const key=`timeObservation${state.week}`; return [{key:"time",audioKey:c[key]?key:"timeObservation8",text:c[key] || c.timeObservation8}];
    }
    if (state.scene === "LAB") return [{key:"lab",audioKey:"labTitle",text:c.labTitle}];
    if (state.scene === "EVIDENCE") { const key=state.evidencePlaced.length >= 3 ? "chooseHighest" : "evidenceTitle"; return [{key:"evidence",audioKey:key,text:c[key]}]; }
    if (state.scene === "DECISION") return [{key:"priority-title",audioKey:"priorityTitleAutoTask",text:c.priorityTitle},{key:"priority-prompt",audioKey:"priorityPromptAutoTask",text:c.priorityPrompt},{key:"plan",audioKey:"followupTitle",text:c.followupTitle}];
    if (state.scene === "EXPAND") return [{key:"expand-title",audioKey:"expandTitle",text:c.expandTitle},{key:"expand-lead",audioKey:"expandLead",text:c.expandLead}];
    if (state.scene === "PLUME" && !state.plumeBriefed) return [{key:"plume-title",audioKey:"plumeTitleTask",text:c.plumeTitle},{key:"plume-lead",audioKey:"plumeLeadTask",text:c.plumeLead}];
    if (state.scene === "REPORT") return [{key:"report-title",text:c.reportTitle}];
    if (state.scene === "STORY") return [{key:"story-caption",text:c[`storyBeat${state.storyBeat}Title`]},{key:"story-body",text:c[`storyBeat${state.storyBeat}Body`]}];
    if (state.scene === "COMPLETE") return [{key:"complete-title",audioKey:"completeTitle",text:c.completeTitle},{key:"complete-lead",audioKey:"completeLead",text:c.completeLead}];
    return [];
  }
  function clearSpeech() { document.querySelectorAll(".is-speaking").forEach(el => el.classList.remove("is-speaking")); }
  function syncNarrationGuard() {
    const shell = document.querySelector(".g3-shell"); if (!shell) return;
    shell.classList.toggle("narration-active",narrationActive);
    document.querySelector(".speech-status")?.remove();
    if (!narrationActive || !["STORY","INTRO"].includes(state.scene)) return;
    const status = document.createElement("div"); status.className = "speech-status";
    status.innerHTML = `<span><i></i>${copy().speakingNow}</span>${speechCanSkip ? `<button data-action="skip-narration">${copy().skipSpeech}</button>` : ""}`;
    shell.append(status);
  }
  function setNarrationGuard(active) {
    narrationActive = active; speechCanSkip = false;
    if (speechSkipTimer) clearTimeout(speechSkipTimer);
    speechSkipTimer = null; syncNarrationGuard();
    if (active) speechSkipTimer = setTimeout(() => { if (!narrationActive) return; speechCanSkip = true; syncNarrationGuard(); },2000);
  }
  function cancelSpeech(unlock = true) {
    speechRun += 1;
    if (speechFallbackTimer) clearTimeout(speechFallbackTimer);
    speechFallbackTimer = null;
    if (narrationAudio) { narrationAudio.pause(); narrationAudio.currentTime = 0; narrationAudio = null; }
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    clearSpeech();
    if (unlock) setNarrationGuard(false);
  }
  function rememberSpeechVoices() {
    if (!("speechSynthesis" in window)) return [];
    const available = speechSynthesis.getVoices();
    if (available.length) speechVoices = available;
    return speechVoices;
  }
  function pickSpeechVoice(voices, locale) {
    const requested = locale.toLowerCase();
    const lang = voice => (voice.lang || "").toLowerCase().replace("_","-");
    const name = voice => (voice.name || "").toLowerCase();
    // Cantonese must never fall back to a generic zh-* voice: on iPad that is
    // commonly Mandarin. Some engines label Cantonese as yue-HK instead.
    if (requested === "zh-hk") {
      return voices.find(voice => /^yue(?:-|$)/.test(lang(voice))) ||
        voices.find(voice => /cantonese|粵語|粤语|sin[- ]?ji|hiumaan|hiugaai/.test(name(voice))) ||
        null;
    }
    const exact = voices.find(voice => lang(voice) === requested);
    if (exact) return exact;
    if (requested === "zh-cn") {
      return voices.find(voice => /^(?:cmn-cn|zh-sg)$/.test(lang(voice))) ||
        voices.find(voice => /mandarin|普通話|普通话|ting[- ]?ting/.test(name(voice))) ||
        voices.find(voice => /^zh(?:-|$)/.test(lang(voice))) ||
        null;
    }
    if (requested.startsWith("en-")) return voices.find(voice => /^en(?:-|$)/.test(lang(voice))) || null;
    return voices.find(voice => lang(voice).split("-")[0] === requested.split("-")[0]) || null;
  }
  function waitForSpeechVoices(locale) {
    const current = rememberSpeechVoices();
    if (pickSpeechVoice(current,locale)) return Promise.resolve(current);
    return new Promise(resolve => {
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        speechSynthesis.removeEventListener("voiceschanged",onVoicesChanged);
        resolve(rememberSpeechVoices());
      };
      const onVoicesChanged = () => {
        const available = rememberSpeechVoices();
        if (available.length && (pickSpeechVoice(available,locale) || locale.toLowerCase() !== "zh-hk")) finish();
      };
      speechSynthesis.addEventListener("voiceschanged",onVoicesChanged);
      setTimeout(finish,1200);
    });
  }
  async function speak(chunks = narration(), feedback = false) {
    cancelSpeech(true); const run = speechRun;
    const segments = chunks.map((chunk,index) => typeof chunk === "string" ? {key:index,audioKey:"",text:chunk} : {...chunk,audioKey:chunk.audioKey || chunk.key}).filter(segment => segment?.text);
    if (state.voiceMuted || !segments.length) return;
    if (!feedback) setNarrationGuard(true);
    const requestedLocale = state.voiceLocale;
    let index = 0;
    const next = async () => {
      if (run !== speechRun) return;
      if (index >= segments.length) { clearSpeech(); if (!feedback) setNarrationGuard(false); return; }
      clearSpeech();
      const segment = segments[index];
      const target = feedback ? document.querySelector("[data-feedback]") : document.querySelector(`[data-speech="${segment.key}"]`);
      target?.classList.add("is-speaking");
      let finished = false;
      const finish = () => { if (finished || run !== speechRun) return; finished = true; if (speechFallbackTimer) clearTimeout(speechFallbackTimer); speechFallbackTimer = null; if (narrationAudio) { narrationAudio.pause(); narrationAudio.onended = null; narrationAudio.onerror = null; narrationAudio = null; } index += 1; next(); };
      const asset = VOICE_ASSETS[requestedLocale]?.[segment.audioKey];
      if (asset) {
        const audio = new Audio(asset); narrationAudio = audio; audio.preload = "auto"; audio.playbackRate = state.voiceRate; audio.preservesPitch = true;
        audio.onended = finish; audio.onerror = finish;
        speechFallbackTimer = setTimeout(finish,30000);
        try { await audio.play(); } catch (_) { finish(); }
        return;
      }
      if (!("speechSynthesis" in window)) { finish(); return; }
      const voices = await waitForSpeechVoices(requestedLocale);
      if (run !== speechRun || state.voiceMuted) { finish(); return; }
      const selectedVoice = pickSpeechVoice(voices,requestedLocale);
      if (requestedLocale.toLowerCase() === "zh-hk" && !selectedVoice) { finish(); return; }
      const u = new SpeechSynthesisUtterance(segment.text); u.lang = selectedVoice?.lang || requestedLocale; u.rate = state.voiceRate;
      u.voice = selectedVoice;
      u.onend = u.onerror = finish;
      // Completion events normally advance narration. This generous watchdog only
      // recovers engines that never send onend/onerror, including product stories.
      speechFallbackTimer = setTimeout(() => {
        if (run !== speechRun) return;
        u.onend = u.onerror = null;
        speechSynthesis.cancel();
        finish();
      },Math.min(180000,Math.max(60000,segment.text.length * 600 / state.voiceRate)));
      try { speechSynthesis.speak(u); } catch (_) { finish(); }
    };
    next();
  }
  function speakFeedback(text, audioKey = "") { speak([{key:"feedback",audioKey,text}], true); }
  function clearGameTimer() { if (timer) clearTimeout(timer); timer = null; }
  function startProductStory(restart = false) {
    clearGameTimer(); cancelSpeech(true);
    if (restart) { state.storyBeat=0;state.storyComplete=false; }
    if (state.scene !== "STORY" || state.storyComplete) return;
    state.storyPlaying=true; render(); speak();
    const advance = ()=>{
      if (state.scene !== "STORY") return;
      if (narrationActive) { timer=setTimeout(advance,250); return; }
      if (state.storyBeat >= STORY_BEATS - 1) { state.storyPlaying=false;state.storyComplete=true;render();return; }
      state.storyBeat+=1;startProductStory();
    };
    timer=setTimeout(advance,STORY_BEAT_MS);
  }
  function leaveScene() {
    clearGameTimer();
    cancelSpeech(true);
    // A cancelled animation must remain retryable when the child returns.
    state.flowRunning = false;
    state.deploymentAnimating = "";
    if (state.labPhase === "scanning") state.labPhase = "extracted";
    if (state.batchPhase === "running") {
      state.batchPhase = "";
      state.results = state.results.slice(0,1);
    }
    if (state.plumePhase === "running") state.plumePhase = "setup";
    state.lastEvidencePlaced = "";
    state.storyPlaying = false;
  }
  function go(scene, record = true) { if (!SCENES.includes(scene)) return; leaveScene(); if (record && state.scene !== scene) state.history = [...state.history,state.scene].slice(-20); state.scene = scene; state.hint = ""; state.feedback = ""; persist(); render(); if(scene==="STORY")startProductStory();else if(scene==="INTRO")startIntro();else speak(); }
  function back() { const history = [...state.history]; const previous = history.pop() || "HOME"; state.history = history; go(previous,false); }
  function installPart(index) {
    const c = copy();
    if (index !== state.buildStep) { state.hint = c.wrongPart; persist(); render(); speakFeedback(state.hint,"wrongPart"); return; }
    state.buildStep += 1; state.hint = ""; persist(); render();
  }
  function deployTo(site) {
    const c = copy(); const index = state.deployments.length;
    if (state.deploymentAnimating) return;
    const valid = index === 0 ? site === "RIV" : index === 1 ? site === "RES" : index === 2 ? ["HAR","OFF"].includes(site) : false;
    if (!valid) { state.hint = c.wrongSite; persist(); render(); speakFeedback(state.hint,"wrongSite"); return; }
    state.deploymentAnimating = site; state.hint = ""; render();
    timer = setTimeout(() => { state.deployments.push(site); if (index === 2) state.thirdSite = site; state.deploymentAnimating = ""; persist(); render(); speakFeedback(c.deployed,"deployed"); },3000);
  }
  function startScan() {
    if (state.labPhase !== "extracted") return;
    state.labPhase = "scanning"; persist(); render();
    timer = setTimeout(() => { const id = currentSampleId(); if (!state.results.some(item => item.id === id)) state.results.push({id,level:signalLevel(id)}); state.labPhase = "result"; persist(); render(); speakFeedback(copy().labResult,"labResult"); },1800);
  }
  function startBatchAnalysis() {
    if (state.results.length !== 1 || state.batchPhase) return;
    const remaining = state.deployments.slice(1); state.batchPhase = "running"; render();
    timer = setTimeout(() => {
      const first = remaining[0]; if (first && !state.results.some(item => item.id === first)) state.results.push({ id:first, level:signalLevel(first) }); render();
      timer = setTimeout(() => {
        const second = remaining[1]; if (second && !state.results.some(item => item.id === second)) state.results.push({ id:second, level:signalLevel(second) }); state.batchPhase = "done"; render(); speakFeedback(copy().allResults,"allResults");
      },1200);
    },1200);
  }
  function placeEvidence(site) {
    if (!site || state.evidencePlaced.includes(site)) return;
    state.evidencePlaced.push(site); state.lastEvidencePlaced = site; persist(); render();
    timer = setTimeout(() => { state.lastEvidencePlaced = ""; render(); },900);
  }
  function startPlume() {
    if (state.plumePlacements.length !== 4 || state.plumePhase === "running") return;
    const c = copy(); const correct = ["A","B","D","E"]; state.plumePhase = "running"; state.feedback = ""; render();
    timer = setTimeout(() => {
      const good = ["A","B","D","E"].every(id => state.plumePlacements.includes(id));
      const feedbackKey = good ? "plumeGood" : "plumeWrong";
      const missing = correct.filter(id => !state.plumePlacements.includes(id));
      const missingText = missing.map(id => c[`plumeMissing${id}`]).filter(Boolean).join(" ");
      state.plumePhase = good ? "done" : "review"; state.plumeComplete = good; state.feedback = good ? c[feedbackKey] : `${c[feedbackKey]} ${missingText}`; persist(); render(); speakFeedback(state.feedback, `${feedbackKey}Task`);
    },2400);
  }
  function openScience() {
    const c = copy(); scienceDialog.innerHTML = `<header><span>📖</span><div><small>${c.realPhoto}</small><h2>${c.scienceTitle}</h2></div><button data-action="close-science" aria-label="Close">×</button></header><div class="science-content"><img src="assets/artificial-mussel-structure.jpg" alt="Artificial Mussel structure"><div><p>${c.scienceBody}</p><div class="science-note metal-note">${c.scienceMetal}</div><div class="science-note radio-note">☢ ${c.scienceRadio}</div><div class="science-note">${c.scienceBoundary}</div><h3>${c.briefDetailTitle}</h3><p>${c.briefDetailNote}</p>${knowledgeFiles().map(file=>`<details class="science-file"><summary>${file.title}</summary><p>${file.body}</p><strong>${file.key}</strong></details>`).join("")}</div></div>`; scienceDialog.showModal();
  }

  app.addEventListener("change", event => {
    if (event.target.name === "ui-locale") { state.uiLocale = event.target.value; persist(); render(); }
    if (event.target.name === "voice-locale") { state.voiceLocale = event.target.value; persist(); }
    if (event.target.name === "voice-rate") { state.voiceRate = Number(event.target.value) || 1; persist(); }
  });
  document.addEventListener("click", event => {
    const button = event.target.closest("[data-action]"); if (!button || button.disabled) return;
    if (Date.now() < suppressClickUntil && button.dataset.action === "place-evidence") { event.preventDefault(); return; }
    const action = button.dataset.action; const c = copy();
    if (!["voice-toggle","voice-replay","story-replay","intro-next"].includes(action)) cancelSpeech(true);
    if (action === "new-game") { clearGameTimer(); cancelSpeech(true); state = freshState({uiLocale:state.uiLocale,voiceLocale:state.voiceLocale,voiceMuted:state.voiceMuted,voiceRate:state.voiceRate}); state.history=["HOME"]; state.scene="INTRO"; persist(); render(); startIntro(); }
    if (action === "home") { clearGameTimer(); cancelSpeech(true); state = freshState({uiLocale:state.uiLocale,voiceLocale:state.voiceLocale,voiceMuted:state.voiceMuted,voiceRate:state.voiceRate}); persist(); render(); }
    if (action === "goto") go(button.dataset.scene);
    if (action === "back") back();
    if (action === "intro-next") { clearGameTimer();cancelSpeech(true);if(state.introBeat<3){state.introBeat++;startIntro();}else go("WHY"); }
    if (action === "answer-radio") { state.radioAnswered=true;persist();render();speak(); }
    if (action === "skip-narration") cancelSpeech(true);
    if (action === "voice-toggle") { state.voiceMuted=!state.voiceMuted; persist(); cancelSpeech(true); render(); if(!state.voiceMuted) speak(); }
    if (action === "voice-replay") speak();
    if (action === "lens" && !state.lensFound && !lensDrag) { state.lensFound=true; state.knowledgePage=0; state.knowledgeVisited=[0]; persist(); render(); speak(); }
    if (action === "knowledge-next") { state.knowledgePage=Math.min(3,state.knowledgePage+1);if(!state.knowledgeVisited.includes(state.knowledgePage))state.knowledgeVisited.push(state.knowledgePage);persist();render();speak(); }
    if (action === "knowledge-prev") { state.knowledgePage=Math.max(0,state.knowledgePage-1);persist();render();speak(); }
    if (action === "install-part") installPart(Number(button.dataset.part));
    if (action === "component-focus") { const id=button.dataset.component;state.componentFocus=id;if(!state.componentVisited.includes(id))state.componentVisited.push(id);persist();render(); }
    if (action === "choose-mark") { state.deviceMark=button.dataset.mark; persist(); render(); }
    if (action === "run-flow") { state.flowRunning=true; persist(); render(); timer=setTimeout(()=>{state.flowRunning=false;state.flowDone=true;persist();render();speakFeedback(copy().flowDone,"flowDone");},3200); }
    if (action === "deploy-site") deployTo(button.dataset.site);
    if (action === "advance-week") { state.week=Math.min(8,state.week+2); persist(); render(); }
    if (action === "storm-choice") { const value=button.dataset.value;let audioKey="stormMoveFeedback";if(value==="record"){state.stormHandled=true;state.stormFeedback=c.stormGood;audioKey="stormGood";}else if(value==="early"){state.stormFeedback=c.stormEarlyFeedback;audioKey="stormEarlyFeedback";}else{state.stormFeedback=c.stormMoveFeedback;}persist();render();speakFeedback(state.stormFeedback,audioKey); }
    if (action === "lab-open" && state.labPhase === "sealed") { state.labPhase="opened";persist();render(); }
    if (action === "lab-extract" && state.labPhase === "opened") { state.labPhase="extracted";persist();render(); }
    if (action === "lab-insert") startScan();
    if (action === "batch-analysis") startBatchAnalysis();
    if (action === "place-evidence") placeEvidence(button.dataset.site);
    if (action === "select-highest") { const good=button.dataset.site==="RIV";if(good){state.highestSelected=true;state.hint=c.highestGood;}else state.hint=c.highestWrong;persist();render();speakFeedback(state.hint,good?"highestGood":"highestWrong"); }
    if (action === "choose-priority") { const ordered=[...state.results].sort((a,b)=>b.level-a.level||a.id.localeCompare(b.id));const expected=ordered[state.priorityOrder.length]?.id;let audioKey="priorityWrong";if(button.dataset.site===expected){state.priorityOrder.push(expected);const done=state.priorityOrder.length>=ordered.length;state.feedback=done?c.priorityDone:c.priorityCorrect;audioKey=done?"priorityDone":"priorityCorrect";}else state.feedback=c.priorityWrong;persist();render();speakFeedback(state.feedback,audioKey); }
    if (action === "choose-plan") { const value=button.dataset.value;state.decision=value;const audioKey=value==="more"?"decisionGood":value==="declare"?"decisionWrongDeclare":"decisionWrongStop";state.feedback=c[audioKey];persist();render();speakFeedback(state.feedback,audioKey); }
    if (action === "plume-brief") { state.plumeBriefed=true;state.plumePhase="setup";state.plumeFocus="";persist();render(); }
    if (action === "plume-zone" && state.plumeBriefed && state.plumePhase === "setup") { const id=button.dataset.zone;state.plumeFocus=id;const index=state.plumePlacements.indexOf(id);if(index>=0)state.plumePlacements.splice(index,1);else if(state.plumePlacements.length<4)state.plumePlacements.push(id);persist();render(); }
    if (action === "plume-toggle" && state.plumePhase === "setup") { const id=button.dataset.zone;const index=state.plumePlacements.indexOf(id);if(index>=0)state.plumePlacements.splice(index,1);else if(state.plumePlacements.length<4)state.plumePlacements.push(id);persist();render(); }
    if (action === "plume-start") startPlume();
    if (action === "plume-retry") { state.plumePhase="setup";state.plumeFocus="";state.feedback="";persist();render(); }
    if (action === "report-finish") { state.reportSeen=true;state.storyBeat=0;state.storyComplete=false;go("STORY"); }
    if (action === "story-skip") { clearGameTimer();cancelSpeech(true);state.storyBeat=STORY_BEATS-1;state.storyPlaying=false;state.storyComplete=true;render(); }
    if (action === "story-replay") startProductStory(true);
    if (action === "story-continue") { state.reportSeen=true;go("AWARD"); }
    if (action === "open-science") openScience();
    if (action === "close-science") scienceDialog.close();
    if (action === "restart") { clearGameTimer(); cancelSpeech(true);state=freshState({uiLocale:state.uiLocale,voiceLocale:state.voiceLocale,voiceMuted:state.voiceMuted,voiceRate:state.voiceRate});persist();render(); }
  });

  app.addEventListener("pointerdown", event => {
    const evidence = event.target.closest(".evidence-file:not(:disabled)");
    if (evidence) {
      const rect=evidence.getBoundingClientRect();const ghost=evidence.cloneNode(true);ghost.disabled=true;ghost.classList.remove("next-target","is-pointer-dragging");ghost.classList.add("evidence-drag-ghost");ghost.style.left=`${rect.left}px`;ghost.style.top=`${rect.top}px`;ghost.style.width=`${rect.width}px`;ghost.style.height=`${rect.height}px`;document.body.appendChild(ghost);
      pointerDrag={x:event.clientX,y:event.clientY,element:evidence,ghost,site:evidence.dataset.site,pointerId:event.pointerId,moved:false};
      evidence.classList.add("drag-source-active");document.body.classList.add("is-evidence-dragging");evidence.setPointerCapture?.(event.pointerId); return;
    }
    const lens = event.target.closest("[data-lens]"); if (!lens || state.lensFound) return;
    lensDrag = { x:event.clientX, y:event.clientY, element:lens, moved:false }; lens.setPointerCapture?.(event.pointerId);
  });
  app.addEventListener("pointermove", event => {
    if (pointerDrag) {
      event.preventDefault(); const dx=event.clientX-pointerDrag.x;const dy=event.clientY-pointerDrag.y;if(Math.abs(dx)+Math.abs(dy)>10)pointerDrag.moved=true;
      pointerDrag.ghost.style.transform=`translate3d(${dx}px,${dy}px,0) rotate(-1deg) scale(1.04)`; return;
    }
    if (!lensDrag) return; const dx=event.clientX-lensDrag.x; const dy=event.clientY-lensDrag.y; if(Math.abs(dx)+Math.abs(dy)>12) lensDrag.moved=true; lensDrag.element.style.transform=`translate(${dx}px,${dy}px)`;
  });
  app.addEventListener("pointerup", event => {
    if (pointerDrag) {
      const drag=pointerDrag;pointerDrag=null;const target=[...document.elementsFromPoint(event.clientX,event.clientY)].map(node=>node.closest?.('[data-drop="evidence"]')).find(Boolean);drag.element.releasePointerCapture?.(drag.pointerId);drag.element.classList.remove("drag-source-active");drag.ghost.remove();document.body.classList.remove("is-evidence-dragging");
      if(drag.moved){suppressClickUntil=Date.now()+450;if(target?.dataset.site===drag.site)placeEvidence(drag.site);} return;
    }
    if (!lensDrag) return; const found=lensDrag.moved; lensDrag=null; if(found){state.lensFound=true;state.knowledgePage=0;state.knowledgeVisited=[0];persist();render();speak();}
  });
  app.addEventListener("pointercancel", () => { if(!pointerDrag)return;pointerDrag.element.classList.remove("drag-source-active");pointerDrag.ghost?.remove();document.body.classList.remove("is-evidence-dragging");pointerDrag=null; });
  app.addEventListener("dragstart", event => {
    const part=event.target.closest("[data-part]"); const evidence=event.target.closest(".evidence-file");
    dragPayload = part ? {type:"part",value:Number(part.dataset.part)} : evidence ? {type:"evidence",value:evidence.dataset.site} : null;
    if(dragPayload) event.dataTransfer?.setData("text/plain",JSON.stringify(dragPayload));
  });
  app.addEventListener("dragover", event => { if(event.target.closest("[data-drop]")) event.preventDefault(); });
  app.addEventListener("drop", event => {
    const target=event.target.closest("[data-drop]"); if(!target||!dragPayload)return;event.preventDefault();
    if(target.dataset.drop==="build"&&dragPayload.type==="part")installPart(dragPayload.value);
    if(target.dataset.drop==="evidence"&&dragPayload.type==="evidence"&&dragPayload.value===target.dataset.site)placeEvidence(dragPayload.value);
    dragPayload=null;
  });
  scienceDialog.addEventListener("click", event => { if(event.target===scienceDialog)scienceDialog.close(); });
  if ("speechSynthesis" in window) {
    rememberSpeechVoices();
    speechSynthesis.addEventListener("voiceschanged",rememberSpeechVoices);
  }
  window.addEventListener("beforeunload",()=>{if(timer)clearTimeout(timer);cancelSpeech(true);});
  window.addEventListener("message",event=>{
    const frame=document.querySelector(".retrieval-frame");
    if(state.scene==="RETRIEVE" && frame && event.source===frame.contentWindow && event.origin===location.origin && event.data?.type==="mussel-retrieved") go("LAB");
  });
  render();
  if (state.scene === "INTRO") startIntro();
  if (state.scene === "STORY") startProductStory();
})();

(function(){'use strict';
const $=id=>document.getElementById(id), core=TraceCore, zip=TraceZip;
const original=document.documentElement.cloneNode(true);
const L={
ja:{subtitle:'ソースコードと基本設計書の対応候補を作成',input:'入力ファイル',offline:'ローカル処理・外部通信なし',source:'ソース (.c / .h / .cpp / .hpp / .cs)',design:'基本設計書 (.doc / .docx)',run:'生成開始',cancel:'中止',clear:'クリア',inputHelp:'ファイルまたはフォルダーを選択（追加選択できます）',dictionary:'処理要約・対応候補用辞書（検索語への自動追加なし）',progress:'実行状況',logs:'実行ログ',idle:'待機中',reading:'ソース解析',indexing:'設計書索引',matching:'照合',done:'完了',stopped:'中止',failed:'失敗',results:'生成結果',exportHTML:'HTML保存',exportCSV:'CSV保存',exportXLSX:'Excel保存',trace:'トレーサビリティ',sourceAnalysis:'ソース解析',index:'設計書索引',filter:'結果を絞り込む',all:'すべて',candidate:'要確認（候補）',generic:'要確認（一般語のみ）',unmatched:'未ヒット',untitled:'表番号なし',prev:'前へ',next:'次へ',viewer:'入力・一致箇所のプレビュー',sourcePreview:'ソースコード',docPreview:'設計書（抽出内容）',previewLimit:'Wordの原レイアウトではなく抽出内容を表示します。クリックするとHTML上の該当用語・セル／段落に移動します。原本Wordのブックマークは変更しません。',limits:'ルール照合による候補。DOCの表・見出しは推定、ページ番号は未測定。',files:'ソース本数',docs:'設計書数',ranges:'全範囲（ファイル）',indices:'索引数',hits:'一致候補',id:'ID',filename:'ファイル',name:'関数・範囲',lines:'行範囲',summary:'処理要約',terms:'検索語',docName:'設計書',head:'見出し階層',headingNumber:'見出し番号',table:'表番号・表名',figure:'図番号・図名',type:'種別',location:'設計書内位置',passage:'該当記述',matched:'一致語',score:'スコア',status:'判定',review:'人手確認',cell:'表セル',heading:'見出し',body:'本文',tableCaption:'表題',figureCaption:'図題',scope:'ファイルスコープ',function:'関数候補',whole:'全範囲',branch:'条件分岐',loop:'反復',return:'戻り処理',empty:'入力または結果がありません',choose:'ファイルを選択',noData:'結果なし',elapsed:'経過',matches:'件',loaded:'保存されたHTML結果を読み込みました',errors:'エラーあり（ログを確認）',call:'呼出候補',write:'代入先候補',condition:'条件式抜粋',action:'操作語',concept:'対象語',unknown:'意味未確定',clearConfirm:'結果と入力をクリアしますか？',selectFiles:'ファイルを選択',selectFolder:'フォルダーを選択',selectedFiles:'選択済みファイル',noneSelected:'ファイルが選択されていません',rangeLabel:'処理範囲（全範囲）',allKeywords:'指定された検索語（全範囲共通）',matchEvidence:'一致した検索語 → 設計書の表記',selectMatch:'トレーサビリティ一覧のリンクを選択すると一致語を表示します。',noRange:'処理範囲がありません',noMatch:'一致なし',locationMissing:'原文位置未取得',originalText:'設計書の表記',resultHelp:'検索語・該当記述のリンクを選択すると、下のプレビューで検索語と設計書の一致箇所を黄色で表示します。横にスクロールするとその他の項目を確認できます。',rangeCount:'語',matchCount:'一致',sourceMatched:'ソースに同じ表記がある場合も黄色で表示します。'},
en:{subtitle:'Source-to-design traceability candidates',input:'Input files',offline:'Local processing · no network',source:'Source (.c / .h / .cpp / .hpp / .cs)',design:'Basic design (.doc / .docx)',run:'Generate',cancel:'Cancel',clear:'Clear',inputHelp:'Select files or folders; additional selections are allowed',dictionary:'Summary and chapter mapping dictionary (no automatic search terms)',progress:'Execution progress',logs:'Execution log',idle:'Ready',reading:'Source analysis',indexing:'Design indexing',matching:'Matching',done:'Complete',stopped:'Cancelled',failed:'Failed',results:'Results',exportHTML:'Save HTML',exportCSV:'Save CSV',exportXLSX:'Save Excel',trace:'Traceability',sourceAnalysis:'Source analysis',index:'Design index',filter:'Filter results',all:'All',candidate:'Review candidate',generic:'Review (generic only)',unmatched:'Unmatched',untitled:'Unnumbered table',prev:'Previous',next:'Next',viewer:'Input and match preview',sourcePreview:'Source code',docPreview:'Design document (extracted content)',previewLimit:'Displays extracted content, not original Word layout. Click to jump to a matched term, cell or paragraph in HTML. Original Word bookmarks are not modified.',limits:'Rule-based candidates. DOC tables/headings are inferred; page numbers not measured.',files:'Source files',docs:'Design files',ranges:'Whole-file ranges',indices:'Index entries',hits:'Matching candidates',id:'ID',filename:'File',name:'Function / scope',lines:'Line range',summary:'Summary',terms:'Keywords',docName:'Design',head:'Heading hierarchy',headingNumber:'Heading no.',table:'Table number / title',figure:'Figure number / title',type:'Type',location:'Document location',passage:'Matched passage',matched:'Matched terms',score:'Score',status:'Status',review:'Manual review',cell:'Table cell',heading:'Heading',body:'Body',tableCaption:'Table caption',figureCaption:'Figure caption',scope:'File scope',function:'Function candidate',whole:'Whole file',branch:'Branch',loop:'Loop',return:'Return',empty:'No inputs or results',choose:'Select a file',noData:'No results',elapsed:'Elapsed',matches:'rows',loaded:'Saved HTML report loaded',errors:'Errors (check log)',call:'Call candidates',write:'Assignment candidates',condition:'Condition snippets',action:'Operation terms',concept:'Subject terms',unknown:'Meaning unresolved',clearConfirm:'Clear inputs and results?',selectFiles:'Select files',selectFolder:'Select folder',selectedFiles:'Selected files',noneSelected:'No files selected',rangeLabel:'Source range (whole file)',allKeywords:'Specified keywords (all files)',matchEvidence:'Matched keyword → original document text',selectMatch:'Select a traceability link to display matched keywords.',noRange:'No source range',noMatch:'No match',locationMissing:'Original position unavailable',originalText:'Original document text',resultHelp:'Select matched terms or passage to highlight the corresponding words in the previews below. Scroll horizontally for more fields.',rangeCount:'terms',matchCount:'matched',sourceMatched:'Literal occurrences in the source are also highlighted.'}
};
Object.assign(L.ja,{editKeywords:'検索語（全ファイル共通）',editHelp:'使用者が指定した検索語だけを使います。1行に1語または1連語を入力。選択済みの全ファイルの全範囲に共通適用します。',reSearch:'全範囲に適用して再検索',discardKeywords:'未適用の変更を破棄',restoreKeywords:'検索語を全てクリアして再検索',editedKeywords:'全範囲に適用済み',autoKeywords:'検索語未指定',activeKeywords:'現在の検索語',draftKeywords:'未適用の変更があります',pendingKeywordRanges:'未適用の処理範囲数',keywordApplied:'再検索完了',beforeHits:'変更前',afterHits:'変更後',keywordReady:'検索語を指定して生成開始してください（未指定時は照合しません）',keywordSearch:'検索語で再検索',keywordNoTerms:'検索語未指定（検索なし）',keywordReview:'一致語・スコアが変化した候補の人手確認は解除します。',keywordRestoreConfirm:'全ファイルの検索語をクリアしますか？'});
Object.assign(L.en,{editKeywords:'Search keywords (all files)',editHelp:'Only user-specified terms are searched. Enter one word or phrase per line. The same terms apply to the entire contents of every selected source file.',reSearch:'Apply & re-search all files',discardKeywords:'Discard unapplied changes',restoreKeywords:'Clear all keywords & re-search',editedKeywords:'Applied to all files',autoKeywords:'No keywords specified',activeKeywords:'Active keywords',draftKeywords:'Unapplied changes',pendingKeywordRanges:'Ranges with unapplied changes',keywordApplied:'Re-search complete',beforeHits:'Before',afterHits:'After',keywordReady:'Specify keywords, then generate. Blank keywords perform no matching.',keywordSearch:'Re-search keywords',keywordNoTerms:'No keywords specified (not searched)',keywordReview:'Manual reviews are cleared for candidates whose matched terms or score changed.',keywordRestoreConfirm:'Clear all search keywords for every file?'});
Object.assign(L.ja,{chapterMap:'設計書 → 実装ファイル',reverseMap:'実装ファイル → 設計書',chapterNumber:'章番号',chapterName:'見出し',headingOrigin:'見出しの出所',tocPage:'目次の頁',implementationFiles:'対応候補ファイル',designChapters:'対応候補の設計章',mappingEvidence:'対応付けの根拠',mappingStatus:'対応状況',mappingCandidate:'対応候補（要確認）',mappingUnknown:'対応不明',nameOnly:'名称推定のみ（要確認）',tocOrigin:'目次',bodyOrigin:'本文見出し（目次未取得）',wholeDocOrigin:'文書全体（見出し未取得）',unreadableOrigin:'読取不可',unresolvedHeading:'目次と本文の対応不明',noHeading:'見出し未取得',unreadable:'読み取り失敗',filePathEvidence:'ファイルパスの記載',fileNameEvidence:'ファイル名の記載',functionEvidence:'関数名の一致',identifierEvidence:'識別子の一致',literalEvidence:'ソース内の文字列の一致',commentTextEvidence:'コメント記述の一致',commentEvidence:'コメントと見出しの一致',specifiedEvidence:'指定語の両側一致',nameConceptEvidence:'名称と設計用語の対応',mappingHelp:'目次または本文の章ごとに、対応候補を根拠付きで表示します。対応候補がない行の対応先・根拠・対応状況は空白です。根拠のリンクから左右に移動できます。',mappingStage:'設計章と実装ファイルの照合',toc:'目次項目',tocTitle:'目次題名',sourceLine:'ソース行',chapterCount:'章数'});
Object.assign(L.en,{chapterMap:'Design → source files',reverseMap:'Source files → design',chapterNumber:'Chapter no.',chapterName:'Heading',headingOrigin:'Heading source',tocPage:'TOC page',implementationFiles:'Candidate source files',designChapters:'Candidate design chapters',mappingEvidence:'Mapping evidence',mappingStatus:'Mapping status',mappingCandidate:'Candidate (review required)',mappingUnknown:'Unresolved',nameOnly:'Name-only estimate (review)',tocOrigin:'Table of contents',bodyOrigin:'Body heading (TOC unavailable)',wholeDocOrigin:'Whole document (heading unavailable)',unreadableOrigin:'Unreadable',unresolvedHeading:'TOC/body heading not resolved',noHeading:'Heading unavailable',unreadable:'Read failed',filePathEvidence:'File path reference',fileNameEvidence:'File name reference',functionEvidence:'Function name match',identifierEvidence:'Identifier match',literalEvidence:'Source string literal match',commentTextEvidence:'Source comment text match',commentEvidence:'Comment/heading match',specifiedEvidence:'Specified term in both',nameConceptEvidence:'Source name/design terms',mappingHelp:'Chapter candidates and their evidence are listed from the TOC or body headings. Rows without a candidate have blank mapping, evidence and status cells. Follow evidence links to paired previews.',mappingStage:'Mapping design chapters to sources',toc:'TOC entry',tocTitle:'TOC title',sourceLine:'Source line',chapterCount:'Chapters'});
Object.assign(L.ja,{runBatch:'章対応表のみ生成（省メモリー）',batchHelp:'設計書1件とソース1件ずつ照合し、章対応表だけを保持します。ファイル間の横断判定・全文索引・検索結果・全文プレビューはありません。',batchReady:'章対応表専用モード。検索語を変更した場合は再生成してください。'});
Object.assign(L.en,{runBatch:'Chapter mapping only (low memory)',batchHelp:'Compare one document and one source at a time; keep only chapter mappings. No cross-file content checks, full index, keyword result list or full-text previews.',batchReady:'Chapter mapping only. Generate again to apply changed search terms.'});
Object.assign(L.ja,{run:'指定語で詳細検索',runBatch:'章対応表を生成',batchHelp:'章単位で本文・図表名を照合し、対応ファイルとコメント概要だけを保持します。一般語の自動検索は行いません。',batchReady:'章対応表専用モード。解析設定を変えた場合は章対応表を再生成してください。',analysisSettings:'章対応表の解析設定（必要な場合のみ変更）',analysisFiles:'ファイル名・パス',analysisIdentifiers:'関数名・識別子',analysisComments:'具体的なコメント',analysisCaptions:'図番号・図名・表番号・表名（コメントと照合）',analysisLiterals:'具体的な文字列リテラル',analysisHelp:'一般語の自動抽出や辞書語による名称推定は行いません。指定語は詳細検索だけに使用します。',programOverview:'プログラム概要（コメント）',figureNameEvidence:'図番・図名とコメント',tableNameEvidence:'表番号・表名とコメント'});
Object.assign(L.en,{run:'Detailed search (specified terms)',runBatch:'Generate chapter mapping',batchHelp:'Compare chapter body and figure/table labels; retain candidate files and comment overviews only. No automatic generic-word search.',batchReady:'Chapter mapping only. Generate again after changing analysis settings.',analysisSettings:'Chapter analysis settings (optional)',analysisFiles:'File names / paths',analysisIdentifiers:'Function names / identifiers',analysisComments:'Specific comments',analysisCaptions:'Figure and table numbers / titles (compare with comments)',analysisLiterals:'Specific string literals',analysisHelp:'No automatic generic terms or dictionary-based name estimates. Specified keywords are used only for detailed search.',programOverview:'Source overview (comments)',figureNameEvidence:'Figure number/title and comment',tableNameEvidence:'Table number/title and comment'});
Object.assign(L.ja,{extractSpecialist:'検索語候補を抽出',specialistLabel:'検索語候補（見出し・図表名・本文の技術名詞／確認・編集）',specialistApprove:'確認済みの検索語を章対応表の解析に使用',specialistHelp:'従来の章対応表用です。CSV照合では、ファイルのI列を編集してください。',specialistStage:'検索語候補を抽出中',specialistDone:'検索語候補の抽出完了',manualMode:'使用者指定語での詳細検索（任意）',specialistCount:'検索語候補',specialistTitles:'対象の見出し・図表名',dictionary:'詳細検索のソース概要用辞書（検索語には追加しません）'});
Object.assign(L.en,{extractSpecialist:'Extract search-term candidates',specialistLabel:'Search-term candidates (headings, figure/table titles, body technical nouns; review and edit)',specialistApprove:'Use reviewed search terms in chapter analysis',specialistHelp:'Extracted candidates are never applied automatically. Remove unwanted terms and tick after review. One term or phrase per line.',specialistStage:'Extracting search-term candidates',specialistDone:'Search-term candidates ready',manualMode:'Detailed search with user-specified terms (optional)',specialistCount:'Search-term candidates',specialistTitles:'Headings and figure/table titles',dictionary:'Source summary dictionary (never adds search words)'});
Object.assign(L.ja,{bodyLineCount:'見出し直後の本文行数（0～100）',extractSpecialist:'検索語CSVを作成',vocabularySave:'検索語CSV保存',vocabularyCount:'CSV行数',csvInput:'確認済み検索語CSVを指定',csvRun:'CSVでプログラム照合（設計書の再指定不要）',csvRecordType:'区分',csvRefNo:'図表番号',csvRefName:'図表名',csvTerms:'登録検索語',csvHelp:'① 設計書から検索語CSVを作成・保存 → ② Excel等で行ごとの検索語を確認・編集 → ③ 確認済みCSVとソースを指定して照合。本文は見出し直後の指定行数（既定5、次の見出しで終了）から電気・電子・ソフトウェアの技術名詞を抽出します。A列は表示用、B列は照合用の設計書名です。図表の行は各文書の目次の後ろに並びます。検索語は同じセル内で1行1語（ExcelではAlt＋Enterで改行）。半角 | と全角 ｜ は検索文字として扱います。',csvResumeHelp:'中断時はHTML保存。再度開いて同じソースフォルダーを選択し、CSV照合で未処理ファイルから再開できます。',csvRestartConfirm:'CSVまたはソースのファイル情報が変更されています。途中経過を使わず最初から照合しますか？',csvReadFailed:'検索語CSVの読み取りに失敗しました',csvLoaded:'登録済み検索語CSV',csvHeading:'見出し',csvFigure:'図',csvTable:'表',csvDocument:'文書'});
Object.assign(L.en,{bodyLineCount:'Body lines after heading (0–100)',extractSpecialist:'Create search-term CSV',vocabularySave:'Save search-term CSV',vocabularyCount:'CSV rows',csvInput:'Select reviewed search-term CSV',csvRun:'Match source files using CSV (no design reload)',csvRecordType:'Record type',csvRefNo:'Figure/table no.',csvRefName:'Figure/table title',csvTerms:'Registered search terms',csvHelp:'1. Create and save the CSV from design documents. 2. Review/edit terms per row in Excel or a CSV editor. 3. Select the reviewed CSV and source files, then match. Extract electrical, electronic and software domain nouns from the configured number of body lines (default 5, stops at next heading). Column A is for display; B contains the full file name. Figure/table rows follow each document TOC. Enter one search term per line in the same cell (Alt+Enter in Excel). Halfwidth | and fullwidth ｜ are search characters.',csvResumeHelp:'If interrupted, save HTML. Reopen it, select the same source folder, and run CSV matching again to resume at unprocessed files.',csvRestartConfirm:'CSV or source file metadata changed. Start a new run instead of resuming?',csvReadFailed:'Could not read search-term CSV',csvLoaded:'Registered search-term CSV',csvHeading:'Heading',csvFigure:'Figure',csvTable:'Table',csvDocument:'Document'});
Object.assign(L.ja,{inputErrors:'設計書の読み取りに失敗（実行ログを確認）',incompleteCsv:'不完全なCSVを保存（照合には使用しないでください）'});
Object.assign(L.en,{inputErrors:'Design document read failed (see log)',incompleteCsv:'Incomplete CSV saved. Do not use it for matching.'});
Object.assign(L.ja,{exportDocLabel:'CSV出力対象',exportAllDocs:'全設計書（個別CSVをZIPに格納）',exportDocError:'CSV保存に失敗しました'});
Object.assign(L.en,{exportDocLabel:'CSV document',exportAllDocs:'All documents (separate CSVs in ZIP)',exportDocError:'CSV export failed'});
Object.assign(L.ja,{extractSpecialist:'照合用CSVを作成',specialistStage:'照合用CSVを作成中',csvLoaded:'確認済み照合用CSV',csvReadFailed:'照合用CSVの読み取りに失敗しました',specialistCount:'候補キーワード',specialistDone:'照合用CSVの作成・保存完了',csvInput:'確認済み照合用CSVを指定',csvRun:'CSVでプログラム照合（設計書の再指定不要）',csvTerms:'照合キーワード',specialistLabel:'章対応表用の候補語（CSV照合には使用しません）',csvHelp:'① 照合用CSVを作成（保存先を指定すると、抽出済み行を順次書き込みます） → ② Excel等でI列の照合キーワードを確認・編集 → ③ 確認済みCSVとソースを指定して照合。本文は見出し直後の指定行数（既定5、次の見出しで終了）。A列は表示用、B列は照合用の設計書名。キーワードは同じセル内で1行1語（ExcelではAlt＋Enter）。',csvSaved:'保存完了',csvPartial:'中止：途中までのCSVを保存',csvSaveCancelled:'保存先の指定を中止しました',csvSaveUnsupported:'このブラウザーはファイルへの逐次保存に対応していません。EdgeまたはChromeを使用してください。',csvSaveFailed:'CSV作成・保存失敗',csvSaving:'書き込み済みCSV行数'});
Object.assign(L.en,{extractSpecialist:'Create matching CSV',specialistStage:'Creating matching CSV',csvLoaded:'Reviewed matching CSV',csvReadFailed:'Could not read matching CSV',specialistCount:'Candidate keywords',specialistDone:'Matching CSV created and saved',csvInput:'Select reviewed matching CSV',csvTerms:'Matching keywords',specialistLabel:'Chapter mapping candidates (not used by CSV matching)',csvHelp:'1. Create matching CSV and select the destination; rows are written as completed. 2. Review/edit matching keywords in column I. 3. Select reviewed CSV and source files, then match. Body lines default to 5. Column A is display; B is full file name. One keyword per line in each cell.',csvSaved:'Saved',csvPartial:'Stopped: partial CSV saved',csvSaveCancelled:'Save destination selection cancelled',csvSaveUnsupported:'This browser does not support incremental file saving. Use Edge or Chrome.',csvSaveFailed:'CSV creation/save failed',csvSaving:'CSV rows written'});
Object.assign(L.ja,{csvRun:'CSVでプログラム照合・結果を保存',csvWriting:'書き込み中',docOutputs:'設計書別CSV',resultCount:'対象行',matchedRows:'一致した行',pairs:'一致した組み合わせ',csvResumeHelp:'画面は長いセルを省略表示します。選んだフォルダー直下に Matches.csv（一致ごとに書き込み）と設計書別CSVを保存します。同名ファイルには連番を付けます。設計書別CSVではA列に先頭行のみ、B列に全行の設計書名を記載します。中断時はHTML保存で再開できます。'});
Object.assign(L.en,{csvRun:'Match CSV and save results',csvWriting:'Writing',docOutputs:'Document CSVs',resultCount:'Input rows',matchedRows:'Matched rows',pairs:'Matches',csvResumeHelp:'Long cells are abbreviated on screen. Each match is written to Matches.csv, followed by one CSV per document directly in your selected folder. Duplicate names are numbered. Document CSVs show the design path once in column A and on every row in B. Save HTML to resume a stopped run.'});
Object.assign(L.ja,{useSavedCsv:'作成したCSVを読み込む',csvLoaded:'読み込んだ照合用CSV',csvInput:'照合用CSVを指定',csvHelp:'① 照合用CSVを作成して保存 → ②「作成したCSVを読み込む」→ ③「CSVでプログラム照合・結果を保存」。必要に応じて②の前にI列を編集し、1セル内に1行1語で保存してください。別のCSVは「照合用CSVを指定」で選択できます。'});
Object.assign(L.en,{useSavedCsv:'Load the CSV just saved',csvLoaded:'Loaded matching CSV',csvInput:'Select matching CSV',csvHelp:'1. Create and save a matching CSV. 2. Load the CSV just saved. 3. Match and save results. Optionally edit column I before loading, one term per line within the cell. Use Select matching CSV to choose another file.'});
Object.assign(L.ja,{directCsv:'設計書別の最終CSVを照合中に逐次出力',csvResumeHelp:'選択したフォルダー直下に1行ずつ書き込み、各冊の先頭行、以降25行ごと、または3秒経過後の行と各冊の末尾で保存を確定します。途中で見るときはコピーを開いてください。チェックを外すと従来の Matches.csv 方式です。'});
Object.assign(L.en,{directCsv:'Write final CSVs by document during matching',csvResumeHelp:'Each row goes to the selected folder. Changes are committed after the first row, then every 25 rows or after a row crosses 3 seconds, and at each document end. Open a copy while running. Uncheck to use the original Matches.csv workflow.'});
let savedCsvHandle=null,loadedFromSaved=false;
function invalidateSavedCSV(){
 savedCsvHandle=null;
 if(loadedFromSaved){csvRecords=[];loadedFromSaved=false;$('csvStatus').textContent=''}
}
let csvRecords=[],exportDocMap=null,exportDocLang='',exportDocNames=[];
const analysisFields={files:'analysisFiles',identifiers:'analysisIdentifiers',comments:'analysisComments',captions:'analysisCaptions',literals:'analysisLiterals'};
function analysisOptions(){return Object.fromEntries(Object.entries(analysisFields).map(([k,id])=>[k,$(id).checked!==false]))}
function setAnalysisOptions(options){if(options)for(let [k,id] of Object.entries(analysisFields))$(id).checked=options[k]!==false}
let lang='ja' ,tab='trace',page=0,stage='idle',busy=false,cancelled=false,progressN=0,progressDetail='',elapsedMs=0,logs=[],state={sources:[],index:[],matches:[],sourceText:{},sourceNames:[],docNames:[],reviews:{},logEntries:[],elapsedMs:0},selected={source:'',sourceId:'',doc:'',start:0,end:0,index:'',target:'',paired:false};
Object.assign(L.ja,{folderUnsupported:'このブラウザーではローカルフォルダー選択が利用できません。Edge／Chromeで開くか、ファイルを選択してください。',folderReading:'フォルダーを読み取り中…',folderFailed:'フォルダーを読み取れませんでした',folderEmpty:'対象のファイルがありません',folderLoaded:'フォルダーの読み取り完了',folderPermission:'フォルダーの読み取り許可が必要です。外部送信は行いません。'});
Object.assign(L.en,{folderUnsupported:'Local folder selection is unavailable in this browser. Open in Edge/Chrome or select files instead.',folderReading:'Reading local folder…',folderFailed:'Could not read folder',folderEmpty:'No supported files',folderLoaded:'Folder read complete',folderPermission:'Local read permission is required. No files are sent externally.'});
Object.assign(L.ja,{selectCompatFolder:'互換フォルダー選択',compatConfirm:'ブラウザーが「アップロード」と表示する場合がありますが、選択したファイルはこの端末内でのみ読み取ります。外部送信は行いません。互換フォルダー選択を開きますか？',folderPermission:'フォルダーの読み取り許可が必要です。互換フォルダー選択も利用できます。外部送信は行いません。'});
Object.assign(L.en,{selectCompatFolder:'Compatible folder picker',compatConfirm:'The browser may label this dialog Upload. Files are only read locally and never transmitted. Open the compatible folder picker?',folderPermission:'Local read permission is required. You may also use the compatible folder picker. No files are sent externally.'});
let selecting=false,folderNoticeKey='',folderNoticeDetail='';
let sourceFiles=new Map,docFiles=new Map,sourceMap=new Map,docMap=new Map,currentFiltered=[],keywordDraft=null,keywordNotice=null;
const t=k=>L[lang][k]||k; const node=(tag,text,cls)=>{let x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x};const fmt=n=>n.toLocaleString(lang==='ja'?'ja-JP':'en-US');
const termText=terms=>terms.map(([k])=>k).join('\n');
const cloneTerms=terms=>terms.map(x=>[...x]);
const sameTerms=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function appliedKeywords(){return state.keywords||[]}
function updateKeywordControls(){
 let ready=state.finalStage==='done'&&state.index.length>0&&!busy&&!selecting,dirty=keywordDraft!==null;
 $('keywordInput').disabled=busy||selecting;$('searchKeywords').disabled=!ready||!dirty;$('discardKeywords').disabled=busy||selecting||!dirty;
 $('restoreKeywords').disabled=!ready||(!dirty&&!appliedKeywords().length);
 let status=state.batch&&state.finalStage==='done'?t('batchReady'):state.finalStage!=='done'?t('keywordReady'):dirty?t('draftKeywords'):keywordNotice?t('keywordApplied')+': '+t('beforeHits')+' '+fmt(keywordNotice.before)+' → '+t('afterHits')+' '+fmt(keywordNotice.after)+' '+t('matches'):appliedKeywords().length?t('editedKeywords'):t('autoKeywords');
 $('keywordStatus').textContent=status;
 $('pendingKeywords').textContent=dirty&&state.finalStage==='done'?(state.batch?t('batchReady'):lang==='ja'?'未適用の検索語があります。保存前に適用または破棄してください。':'Unapplied keywords. Apply or discard changes before saving.'):'';
 for(const id of ['exportHTML','exportCSV','exportXLSX'])$(id).disabled=busy||!(state.matches.length||(state.batch&&state.finalStage==='done'&&state.chapterMap?.chapters.length))||(!state.batch&&dirty);if(!busy&&state.csvMode&&state.chapterMap?.chapters.length&&(!diskResults.has(state)||diskResults.get(state).log))$('exportHTML').disabled=false;syncDocExport();
}
function renderKeywordEditor(){$('keywordInput').value=keywordDraft??termText(appliedKeywords());updateKeywordControls()}
$('keywordInput').oninput=()=>{if(busy)return;let raw=$('keywordInput').value;keywordDraft=raw===termText(appliedKeywords())?null:raw;updateKeywordControls()};
$('discardKeywords').onclick=()=>{keywordDraft=null;renderKeywordEditor()};
async function reSearch(clear=false){
 if(busy||selecting||state.finalStage!=='done'||!state.index.length)return;
 if(clear&&!confirm(t('keywordRestoreConfirm')))return;
 let next=clear?[]:core.manualKeywords($('keywordInput').value),before=state.matches.filter(r=>r.doc).length;
 if(sameTerms(appliedKeywords(),next)){keywordDraft=null;renderKeywordEditor();return}
 busy=true;cancelled=false;let start=performance.now();renderFiles();updateKeywordControls();updateStage('keywordSearch',0,'');
 try{
  // Stage the full replacement; cancellation never commits partial keyword or result changes.
  let sources=state.sources.map(s=>({...s,terms:cloneTerms(next)})),result=[];
  for(let [i,s] of sources.entries()){await tick();check();updateStage('keywordSearch',Math.floor(99*i/sources.length),s.file);result.push(...core.match([s],next.length?state.index:[]))}
  check();
  updateStage('mappingStage',99);await tick();check();let chapterMap=buildChapterMap(sources,next);check();
  let oldRows=new Map(result.map(r=>[r.source+'/'+r.doc,r]));
  for(let r of state.matches){let key=r.source+'/'+r.doc,n=oldRows.get(key);if(!n||n.term!==r.term||n.score!==r.score||n.status!==r.status)delete state.reviews[key]}
  state.sources=sources;state.keywords=cloneTerms(next);state.matches=result;state.chapterMap=chapterMap;keywordDraft=null;
  let after=result.filter(r=>r.doc).length;keywordNotice={before,after};
  state.elapsedMs=elapsedMs=performance.now()-start;updateStage('done',100);
  log('KEYWORDS ALL '+sources.length+' files / '+before+' -> '+after+' hits; '+next.length+' terms');
  syncMaps();let chosen=result.find(r=>r.source===selected.sourceId&&r.doc===selected.index&&r.doc)||result.find(r=>r.source===selected.sourceId&&r.doc)||result.find(r=>r.doc)||result[0];if(chosen)selectTrace(chosen);
  page=0;state.finalStage='done';state.progressN=100;
 }catch(e){log('KEYWORDS '+e.message);updateStage(e.message==='__cancel__'?'stopped':'failed',progressN);state.finalStage='done';state.progressN=100}
 finally{busy=false;state.logEntries=[...logs];renderFiles();syncMaps();renderStats();renderResults();renderPreview()}
}
$('searchKeywords').onclick=()=>reSearch(false);
$('restoreKeywords').onclick=()=>reSearch(true);

function summary(s){let a=[t(s.kind)];if(s.actions.length)a.push(t('action')+': '+s.actions.join('、'));if(s.concepts.length)a.push(t('concept')+': '+s.concepts.join('、'));if(!s.actions.length&&!s.concepts.length)a.push(t('unknown'));a.push(...s.flags.map(t));for(let [key,arr] of [['call',s.calls],['write',s.writes],['condition',s.conditions]])if(arr?.length)a.push(t(key)+': '+arr.join(', '));return a.join(' / ')}
function sid(s){return s.kind==='whole'?t('whole'):s.kind==='scope'?t('scope'):s.name}
function updateStage(k,n,detail=''){stage=k;progressN=n;progressDetail=detail;$('stage').textContent=t(k);$('bar').style.width=n+'%';$('bar').parentElement.setAttribute('aria-valuenow',n);$('progressText').textContent=n+'% '+detail;$('elapsed').textContent=t('elapsed')+' '+(elapsedMs/1000).toFixed(2)+' s'}
function log(msg){logs.push(msg);$('logs').textContent=logs.join('\n');$('logs').scrollTop=$('logs').scrollHeight}
function setLang(){lang=$('lang').value;document.documentElement.lang=lang;for(let e of document.querySelectorAll('[data-t]'))e.textContent=t(e.dataset.t);for(let e of document.querySelectorAll('[data-ph]'))e.placeholder=t(e.dataset.ph);updateStage(stage,progressN,progressDetail);syncMaps();renderStats();renderFiles();renderFolderNotice();renderResults();renderPreview()}
function renderStats(){let a=[['files',state.sourceNames.length||sourceFiles.size],['docs',state.docNames.length||docFiles.size],['ranges',state.sources.length],['indices',state.index.length],['hits',state.matches.filter(x=>x.doc).length]];if(state.csvMode){
 const out=diskResults.get(state),rows=state.chapterMap.chapters;
 a=[['files',state.sourceNames.length],['docs',state.docNames.length],['resultCount',rows.length],['matchedRows',out?.matched??rows.filter(c=>c.links.length).length],['pairs',out?.count??rows.reduce((n,c)=>n+c.links.length,0)]];
 }$('stats').replaceChildren(...a.map(([k,v])=>{let x=node('div',undefined,'stat');x.append(node('span',t(k),'muted'),node('div',fmt(v)));return x}))}
function renderFiles(){$('directCsv').disabled=busy||selecting;$('useSavedCsv').hidden=!savedCsvHandle;$('useSavedCsv').disabled=busy||selecting||!savedCsvHandle;for(let [m,el] of [[sourceFiles,'sourceSelected'],[docFiles,'docSelected']]){$(el).replaceChildren(node('strong',m.size?t('selectedFiles')+': '+fmt(m.size):t('noneSelected')),...[...m.keys()].map(n=>node('div',n)))} $('run').disabled=busy||selecting||!sourceFiles.size||!docFiles.size;$('runBatch').disabled=$('run').disabled;$('csvRun').disabled=busy||selecting||!sourceFiles.size||!csvRecords.length;$('csvInputButton').disabled=busy||selecting;$('extractSpecialist').disabled=busy||selecting||!docFiles.size;$('bodyLineCount').disabled=busy||selecting;$('specialistInput').disabled=busy||selecting;$('specialistApproved').disabled=busy||selecting;$('cancel').disabled=!busy;$('clear').disabled=busy||selecting;for(let id of ['sourceFiles','docFiles','sourceFilesButton','sourceFolderButton','docFilesButton','docFolderButton','sourceCompatButton','docCompatButton','sourceCompatFolder','docCompatFolder','dict',...Object.values(analysisFields)])$(id).disabled=busy||selecting}
const sourceExt=/\.(c|h|cpp|hpp|cs)$/i,docExt=/\.docx?$/i;
function renderFolderNotice(){let el=$('folderNotice');el.hidden=!folderNoticeKey;el.textContent=folderNoticeKey?t(folderNoticeKey)+(folderNoticeDetail?' · '+folderNoticeDetail:''):''}
function folderNotice(key,detail=''){folderNoticeKey=key;folderNoticeDetail=detail;renderFolderNotice()}
function acceptedFile(name,re){return re.test(name)&&!name.startsWith('~$')}
function getFiles(e,m,re){if(m===docFiles){invalidateSavedCSV();$('specialistApproved').checked=false;$('specialistStatus').textContent=''}for(let f of e.target.files){if(acceptedFile(f.name,re)&&!((f.webkitRelativePath||'').split('/').includes('.git')))m.set(f.webkitRelativePath||f.name,f)}folderNotice('');renderFiles();renderStats();e.target.value=''}
$('sourceFiles').addEventListener('change',e=>getFiles(e,sourceFiles,sourceExt));$('docFiles').addEventListener('change',e=>getFiles(e,docFiles,docExt));
for(let id of ['sourceFiles','docFiles'])$(id+'Button').onclick=()=>$(id).click();
// Explicit local-only compatibility picker.
function compatFolder(inputId){
 if(busy||selecting)return;
 const input=$(inputId);
 if(!('webkitdirectory' in input)){folderNotice('folderUnsupported');return}
 if(!confirm(t('compatConfirm')))return;
 input.value='';input.click();
}
function getCompatFiles(e,m,re){
 const input=e.target,found=new Map;
 for(const f of input.files||[]){
  const path=f.webkitRelativePath||'';
  if(path&&acceptedFile(f.name,re)&&!path.split('/').includes('.git'))found.set(path,f);
 }
 input.value='';
 if(!found.size){folderNotice('folderEmpty');return}
 for(const [name,file] of found)m.set(name,file);
 if(m===docFiles){invalidateSavedCSV();$('specialistApproved').checked=false;$('specialistStatus').textContent=''}
 folderNotice('folderLoaded',String(found.size));renderFiles();renderStats();
}
$('sourceCompatFolder').addEventListener('change',e=>getCompatFiles(e,sourceFiles,sourceExt));
$('docCompatFolder').addEventListener('change',e=>getCompatFiles(e,docFiles,docExt));
$('sourceCompatButton').onclick=()=>compatFolder('sourceCompatFolder');
$('docCompatButton').onclick=()=>compatFolder('docCompatFolder');
// Read only. Stage results until traversal finishes so a denied
// or interrupted selection never changes the previous selection.
async function readFolder(handle,prefix,out,re){
 if(handle.name==='.git')return;
 for await(let entry of handle.values()){
  const name=prefix+'/'+entry.name;
  if(entry.kind==='directory'){if(entry.name!=='.git')await readFolder(entry,name,out,re)}
  else if(entry.kind==='file'&&acceptedFile(entry.name,re))out.set(name,await entry.getFile());
 }
}
async function chooseFolder(m,re,id){
 if(busy||selecting)return;
 if(typeof globalThis.showDirectoryPicker!=='function'){compatFolder(id==='trace-source'?'sourceCompatFolder':'docCompatFolder');return}
 selecting=true;renderFiles();folderNotice('folderReading');
 try{
  const handle=await globalThis.showDirectoryPicker({id,mode:'read'});
  const found=new Map;
  await readFolder(handle,handle.name,found,re);
  if(!found.size){folderNotice('folderEmpty',handle.name);return}
  for(let [name,file] of found)m.set(name,file);if(m===docFiles){invalidateSavedCSV();$('specialistApproved').checked=false;$('specialistStatus').textContent=''}
  folderNotice('folderLoaded',handle.name+' / '+found.size);
 }catch(e){
  if(e?.name==='AbortError')folderNotice('');
  else if(e?.name==='NotAllowedError'||e?.name==='SecurityError')folderNotice('folderPermission');
  else folderNotice('folderFailed',e?.message||String(e));
 }finally{selecting=false;renderFiles();renderStats()}
}
$('sourceFolderButton').onclick=()=>chooseFolder(sourceFiles,sourceExt,'trace-source');
$('docFolderButton').onclick=()=>chooseFolder(docFiles,docExt,'trace-design');
const tick=()=>new Promise(r=>setTimeout(r,0)); const check=()=>{if(cancelled)throw Error('__cancel__')};
async function run(){if(selecting||busy)return;if(state.batch)setTab('trace');let requested=core.manualKeywords($('keywordInput').value);busy=true;cancelled=false;keywordDraft=null;keywordNotice=null;selected={source:'',sourceId:'',doc:'',start:0,end:0,index:'',target:'',paired:false};state={sources:[],index:[],matches:[],keywords:cloneTerms(requested),sourceText:{},sourceNames:[],docNames:[],requestedSourceNames:[...sourceFiles.keys()].sort((a,b)=>a.localeCompare(b)),requestedDocNames:[...docFiles.keys()].sort((a,b)=>a.localeCompare(b)),mappingRules:$('dict').value,analysisOptions:analysisOptions(),reviews:{},logEntries:[],elapsedMs:0};logs=[];$('logs').textContent='';renderFiles();syncMaps();renderResults();renderStats();renderPreview();let start=performance.now(),errors=0,timer=setInterval(()=>{elapsedMs=performance.now()-start;$('elapsed').textContent=t('elapsed')+' '+(elapsedMs/1000).toFixed(2)+' s'},100);let rules=core.dict($('dict').value);
 try{let i=0;for(let [name,f] of [...sourceFiles].sort(([a],[b])=>a.localeCompare(b))){check();updateStage('reading',Math.floor(20*i/sourceFiles.size),name);await tick();try{let text=core.decodeSource(await f.arrayBuffer());state.sourceText[name]=text;state.sourceNames.push(name);state.sources.push(core.wholeSource(text,name,rules,requested));log('SRC '+name)}catch(e){errors++;log('ERROR SRC '+name+': '+e.message)}i++;renderStats()}
 state.sources.forEach((s,i)=>s.id='P'+String(i+1).padStart(6,'0'));i=0;for(let [name,f] of [...docFiles].sort(([a],[b])=>a.localeCompare(b))){check();updateStage('indexing',20+Math.floor(40*i/docFiles.size),name);await tick();try{let data=await f.arrayBuffer(),rows=/\.docx$/i.test(name)?await core.docxIndex(data,name,zip):core.docIndex(data,name);state.docNames.push(name);state.index.push(...rows);log('DOC '+name+' / '+rows.length)}catch(e){errors++;log('ERROR DOC '+name+': '+e.message)}i++;renderStats()}
 state.index.forEach((d,i)=>d.id='D'+String(i+1).padStart(6,'0'));if(!state.sources.length||!state.index.length)throw Error('No source candidates or document index entries');i=0;for(let s of state.sources){check();updateStage('matching',60+Math.floor(39*i/state.sources.length),s.id+' '+s.name);await tick();state.matches.push(...core.match([s],requested.length?state.index:[]));i++;renderStats()}
 updateStage('mappingStage',99);await tick();check();state.chapterMap=buildChapterMap(state.sources,requested);check();log('CHAPTERS '+state.chapterMap.chapters.length+' / SOURCES '+state.chapterMap.reverse.length);
 state.elapsedMs=performance.now()-start;elapsedMs=state.elapsedMs;updateStage('done',100,errors?t('errors'):'');log('RESULT '+state.matches.length+' rows; '+errors+' read errors');}
 catch(e){updateStage(e.message==='__cancel__'?'stopped':'failed',progressN,e.message==='__cancel__'?'':e.message);log(e.message);state.elapsedMs=performance.now()-start}
 finally{clearInterval(timer);busy=false;state.logEntries=[...logs];state.finalStage=stage;state.progressN=progressN;renderFiles();syncMaps();selectInitial();renderStats();renderResults();renderPreview()}}
// Reviewable candidate extraction: titles plus bounded domain nouns from body lines.
// No extracted term is automatically approved.
$('bodyLineCount').onchange=()=>{if(busy)return;invalidateSavedCSV();$('bodyLineCount').value=String(core.bodyLineLimit($('bodyLineCount').value));$('specialistApproved').checked=false;$('specialistStatus').textContent='';renderFiles()};
$('specialistInput').oninput=()=>{$('specialistApproved').checked=false;$('specialistStatus').textContent=''};
async function extractSpecialist(){
 if(busy||selecting||!docFiles.size)return;
 if(typeof globalThis.showSaveFilePicker!=='function'){$('specialistStatus').textContent=t('csvSaveUnsupported');return}
 busy=true;cancelled=false;renderFiles();updateKeywordControls();let terms=new Map,titles=0,errors=0,count=0,headings=0,emptyDocs=0,previous=null,handle=null,writer=null,start=performance.now(),files=[...docFiles].sort(([a],[b])=>a.localeCompare(b));
 $('specialistStatus').textContent='';$('specialistApproved').checked=false;
 async function write(data){try{await writer.write(data)}catch(e){throw Object.assign(new Error(e.message),{csvWriteFailure:true})}}
 async function emit(record){check();await write(core.vocabularyCsvRow(record,lang,previous));previous=record.file;count++;if(record.kind==='heading')headings++;$('specialistStatus').textContent=t('csvSaving')+' '+fmt(count)}
 try{
  // The picker must run directly within the button's user activation.
  handle=await globalThis.showSaveFilePicker({id:'trace-matching-csv',suggestedName:'TraceabilityInput.csv',types:[{description:'CSV',accept:{'text/csv':['.csv']}}]});
  if(cancelled)throw Error('__cancel__');invalidateSavedCSV();csvRecords=[];$('csvStatus').textContent='';writer=await handle.createWritable();await write(core.vocabularyCsvHeader(lang));start=performance.now();
  for(let [i,[name,file]] of files.entries()){
   check();updateStage('specialistStage',Math.floor(99*i/files.length),name);await tick();check();
   try{let before=headings,result=await core.collectSpecialistTerms(file,name,zip,check,core.bodyLineLimit($('bodyLineCount').value),emit);titles+=result.titles;
    if(/\.doc$/i.test(name)){
     log((lang==='ja'?'見出し ':'Headings ')+(headings-before)+' / '+name);
     if(headings===before)emptyDocs++
    }
    for(let v of result.terms){let k=core.norm(v.term),old=terms.get(k);if(old){old.count+=v.count;old.rank=Math.min(old.rank,v.rank)}else terms.set(k,v)}}
   catch(e){if(e.message==='__cancel__'||e.csvWriteFailure)throw e;errors++;await emit({file:name,kind:'document',number:'',name:'',refNumber:'',refName:'',page:'',terms:[]});log('ERROR TERM '+name+': '+e.message)}
  }
  check();await writer.close();writer=null;
  if(!errors&&count&&typeof handle.getFile==='function')savedCsvHandle=handle;
  let list=[...terms.values()].sort((a,b)=>a.rank-b.rank||b.count-a.count||a.term.localeCompare(b.term));$('specialistInput').value=list.map(v=>v.term).join('\n');$('specialistApproved').checked=false;$('specialistStatus').textContent=t(errors?'incompleteCsv':'csvSaved')+' '+handle.name+' / '+t('vocabularyCount')+' '+fmt(count)+' / '+t('specialistCount')+' '+fmt(list.length)+' / '+t('specialistTitles')+' '+fmt(titles)+(lang==='ja'?' / 見出し ':' / Headings ')+fmt(headings)+(emptyDocs?(lang==='ja'?' / 見出し0件のDOC '+emptyDocs+'冊（実行ログ参照）':' / DOC files with no headings: '+emptyDocs+' (see log)'):'')+(errors?' / '+t('errors')+' '+fmt(errors):'');elapsedMs=performance.now()-start;updateStage(errors?'inputErrors':'specialistDone',errors?progressN:100,errors?t('errors')+' '+fmt(errors):'');log((errors?'CSV INCOMPLETE ':'CSV SAVED ')+handle.name+' / '+count+' rows / '+errors+' errors');
 }catch(e){
  if(e.name==='AbortError'&&!handle){$('specialistStatus').textContent=t('csvSaveCancelled')}
  else if(e.message==='__cancel__'&&writer){try{await writer.close();writer=null;$('specialistStatus').textContent=t('csvPartial')+' '+handle.name+' / '+fmt(count);updateStage('stopped',progressN);log('CSV PARTIAL '+count+' rows')}catch(err){$('specialistStatus').textContent=t('csvSaveFailed')+': '+err.message;updateStage('failed',progressN,err.message)}}
  else{$('specialistStatus').textContent=t('csvSaveFailed')+': '+e.message;updateStage('failed',progressN,e.message);log('ERROR CSV SAVE '+e.message)}
  if(writer){try{await writer.abort()}catch(_){}writer=null}
 }finally{busy=false;renderFiles();updateKeywordControls()}
}
$('extractSpecialist').onclick=extractSpecialist;
$('csvInputButton').onclick=()=>$('csvInputFile').click();
async function loadMatchingCSV(read,fromSaved=false){
 if(busy||selecting)return;
 selecting=true;renderFiles();
 try{
  const f=await read(),records=core.parseVocabularyCsv(core.decodeSource(await f.arrayBuffer()));
  if(!records.length)throw Error('No records');
  csvRecords=records;loadedFromSaved=fromSaved;
  $('resultSaveStatus').textContent='';
  $('csvStatus').textContent=t('csvLoaded')+' '+f.name+' / '+fmt(records.length)+' '+t('vocabularyCount');
 }catch(err){
  csvRecords=[];loadedFromSaved=false;$('csvStatus').textContent=t('csvReadFailed')+' '+err.message;
 }finally{selecting=false;renderFiles()}
}
$('csvInputFile').addEventListener('change',async e=>{
 const f=e.target.files?.[0];if(!f)return;e.target.value='';await loadMatchingCSV(()=>f);
});
$('useSavedCsv').onclick=()=>{if(savedCsvHandle)return loadMatchingCSV(()=>savedCsvHandle.getFile(),true)};
function sourceManifest(){return [...sourceFiles].sort(([a],[b])=>a.localeCompare(b)).map(([file,f])=>({file,size:f.size,lastModified:f.lastModified}))}
// Compare checkpoint metadata without serializing/duplicating the entire CSV.
function sameCsvRecords(a,b){return a?.length===b.length&&b.every((r,i)=>['file','kind','number','name','refNumber','refName','page'].every(k=>a[i][k]===r[k])&&a[i].terms.length===r.terms.length&&r.terms.every((t,j)=>a[i].terms[j]===t))}
function sameSourceManifest(a,b){return a?.length===b.length&&b.every((r,i)=>a[i].file===r.file&&a[i].size===r.size&&a[i].lastModified===r.lastModified)}
function csvLabel(r){return r.kind==='figure'||r.kind==='table'?[r.refNumber,r.refName].filter(Boolean).join(' '):[r.number,r.name].filter(Boolean).join(' ')}
// CSV matching writes one correspondence per record. Only source byte ranges,
// row counters and input metadata survive a scan. No accumulating link graph.
const diskResults=new WeakMap(), utf8=new TextEncoder();
const resultFolderHint=()=>lang==='ja'?'結果の保存先フォルダーを選択':'Choose a results folder';
async function createOutput(){
 if(!globalThis.showDirectoryPicker)throw Error(t('folderUnsupported'));
 const parent=await globalThis.showDirectoryPicker({mode:'readwrite',id:'trace-results'});
 return {root:parent,path:lang==='ja'?'選択したフォルダー「'+parent.name+'」直下':'Directly in selected folder “'+parent.name+'”',segments:[],offset:0,docs:new Map,rows:[],count:0,nextIndex:new Map};
}
// Keep the original document path for optional ZIP export only.
async function allocateCsv(out,base,suffix){
 const key=(base+suffix).toLowerCase();
 for(let i=out.nextIndex.get(key)||1;;i++){
  const name=base+(i===1?'':'_'+i)+suffix;
  try{await out.root.getFileHandle(name,{create:false});continue}
  catch(e){if(e.name==='TypeMismatchError')continue;if(e.name!=='NotFoundError')throw e}
  const handle=await out.root.getFileHandle(name,{create:true});
  if((await handle.getFile()).size)continue;
  out.nextIndex.set(key,i+1);
  out.pendingCsv={name,handle};return out.pendingCsv;
 }
}
// Only clean up an empty CSV that this run allocated in the selected directory.
// Never remove files chosen via a save dialog, prior output or a nonempty file.
async function cleanupPending(out){
 const p=out.pendingCsv;if(!p)return '';
 try{
  const h=await out.root.getFileHandle(p.name,{create:false});
  if(await p.handle.isSameEntry(h)&&(await h.getFile()).size===0){
   await out.root.removeEntry(p.name);return '';
  }
 }catch(e){if(e.name==='NotFoundError')return ''}
 return (lang==='ja'?' / 未完了ファイルを確認してください ':' / Check incomplete file ')+p.name;
}
function matchEvidence(term){return {kind:'specifiedEvidence',value:term,sourceValue:term,doc:'',location:'',passage:'',sourceLine:0}}
function singleLine(x){return String(x??'').replace(/[\r\n]/g,' ')}
async function startMatchLog(out){
 const log=await allocateCsv(out,'Matches','.csv');out.handle=log.handle;out.logName=log.name;
 out.writer=await out.handle.createWritable();
 const data=utf8.encode(core.csvString([lang==='ja'?['行ID','キーワード番号','設計書','章番号','見出し・図表名','実装ファイル','一致キーワード']:['Row ID','Keyword IDs','Design document','Chapter','Heading or caption','Source','Matched keywords']])+'\r\n');
 await out.writer.write(data);out.headerSize=out.offset=data.length;
}
async function writeHit(out,j,rev,ids){
 const c=state.chapterMap.chapters[j];
 const row=[j+1,ids.map(k=>k+1).join(' '),c.file,c.num,c.refName||c.name,rev.file,ids.map(k=>c.terms[k]).join(' / ')];
 const data=utf8.encode(core.csvString([row.map(singleLine)]).slice(1)+'\r\n');
 await out.writer.write(data);out.offset+=data.length;
 if(!out.hits[j]){out.hits[j]=1;out.matched++}
 out.count++;
}
async function closeLog(out){
 if(!out.writer)return;
 const writer=out.writer;out.writer=null;
 try{await writer.close()}catch(e){try{await writer.abort()}catch{}throw e}
 out.log=await out.handle.getFile();
 if(out.log.size!==out.offset)throw Error('Matches.csv: incomplete file');
 out.pendingCsv=null;
}
// Each source occupies one sorted run in the journal. Only one cursor per
// source, with a bounded byte buffer, is needed for the forward merge.
async function* sourceHits(out,i){
 if(out.direct){yield* out.direct.reverse(i);return}
 const segment=out.segments[i];if(!segment)return;
 let [pos,end]=segment,tail='',decoder=new TextDecoder(),last=-1;
 while(pos<end){
  const next=Math.min(pos+out.chunk,end);
  const data=await out.log.slice(pos,next).arrayBuffer();
  if(data.byteLength!==next-pos)throw Error('Matches.csv: short read');
  pos=next;
  const lines=(tail+decoder.decode(data,{stream:pos<end})).split('\n');tail=lines.pop();
  for(const line of lines){
   const m=/^"(\d+)","([0-9 ]+)",/.exec(line);
   if(!m)throw Error('Invalid Matches.csv record');
   const j=Number(m[1])-1;
   if(j<=last||j>=out.map.chapters.length)throw Error('Matches.csv: row order');
   last=j;
   yield {j,ids:m[2].split(' ').map(n=>Number(n)-1)};
  }
 }
 if(tail)throw Error('Matches.csv: truncated record');
}
function recoveredLink(out,i,hit,reverse){
 const r=out.map.reverse[i],c=out.map.chapters[hit.j],evidence=hit.ids.map(k=>matchEvidence(c.terms[k]));
 return reverse?{chapter:c.id,file:c.file,num:c.num,name:c.name,label:c.label,recordKind:c.recordKind,refNumber:c.refNumber,refName:c.refName,confidence:'direct',evidence}:
 {source:r.source,file:r.file,confidence:'direct',overview:r.overview,overviewLine:r.overviewLine,evidence};
}
async function reverseRecord(out,i){
 const chapters=[];for await(const hit of sourceHits(out,i))chapters.push(recoveredLink(out,i,hit,true));
 return {...out.map.reverse[i],chapters};
}
async function* forwardRecords(out,stop=()=>{}){
 if(out.direct){yield* out.direct.rows(0,out.rows.length,stop);return}
 const waiting=new Map();
 async function advance(cursor){
  const {value,done}=await cursor.iter.next();if(done)return;
  cursor.hit=value;
  if(!waiting.has(value.j))waiting.set(value.j,[]);
  waiting.get(value.j).push(cursor);
 }
 for(let i=0;i<out.map.reverse.length;i++){stop();if(out.segments[i])await advance({i,iter:sourceHits(out,i)})}
 for(let [j,c] of out.map.chapters.entries()){
  stop();const links=[],list=waiting.get(j)||[];waiting.delete(j);
  list.sort((a,b)=>a.i-b.i);
  for(const cursor of list){links.push(recoveredLink(out,cursor.i,cursor.hit,false));await advance(cursor)}
  yield {...c,links};
 }
}
function forwardHeader(){
 return [lang==='ja'?'設計書（表示用）':'Design document (display)',...activeColumns('chapters').map(t)];
}
function forwardValues(row,first){
 return [first?row.file:'',...mapValues(row,false)];
}
async function saveDesignCSVs(out){
 const used=new Set,dirs=new Set;
 let current=null,writer=null,offset=0,index=0;
 async function finish(){
  if(!writer)return;
  await writer.close();writer=null;
  current.file=await current.handle.getFile();
  if(current.file.size!==offset)throw Error('CSV size mismatch');
  out.pendingCsv=null;out.docs.set(current.doc,current);
 }
 try{
  for await(const c of forwardRecords(out,check)){
   const first=current?.doc!==c.file;
   if(first){
    await finish();check();
    current=await newDesignFile(out,c.file,used,dirs);
    writer=await current.handle.createWritable();
    const header=utf8.encode(core.csvString([forwardHeader()]));
    await writer.write(header);offset=header.length;
   }
   const data=utf8.encode('\r\n'+core.csvString([forwardValues(c,first)]).slice(1));
   await writer.write(data);
   out.rows.push({ref:current,start:offset+2,end:offset+data.length});offset+=data.length;
   if((++index%50)===0)updateStage('csvWriting',99,index+' / '+out.map.chapters.length);
  }
  await finish();
 }finally{if(writer)try{await writer.abort()}catch{}}
}
async function storedValues(out,i,reverse){
 if(reverse)return mapValues(await reverseRecord(out,i),true);
 const p=out.rows[i];if(!p?.ref.file)return mapValues(out.map.chapters[i]);
 const text=await p.ref.file.slice(p.start,p.end).text(),values=core.parseCsv(text)[0];
 if(!values||values.length!==csvColumns.length+1)throw Error('CSV read failed');
 return values.slice(1);
}
async function newDesignFile(out,doc,used,dirs){
    let parts=docExportPath(doc),base=parts.pop(),prefix='';
    for(let part of parts){
     let k=1,s=part;while(used.has((prefix+s).toLowerCase()))s=part+'_'+(++k);
     prefix+=s+'/';dirs.add(prefix.slice(0,-1).toLowerCase());
    }
    let name=base+'_Traceability.csv',k=1;
    while(used.has((prefix+name).toLowerCase())||dirs.has((prefix+name).toLowerCase()))name=base+'_'+(++k)+'_Traceability.csv';
    used.add((prefix+name).toLowerCase());
    return {doc:doc,path:prefix+name,...await allocateCsv(out,base,'_Traceability.csv')};
}
// Direct final CSV mode. One bit per source and normalized term, no link graph.
// Keep both caches bounded. Results beyond the cache are recomputed on demand
// from the original browser File snapshots, never from a different selection.
function directIndex(out,names){
 const files=names.map(n=>sourceFiles.get(n)),paths=names.map(core.csvNorm);
 const masks=new Map(),texts=new Map(),stride=Math.ceil(names.length/8);
 let left=16*1024*1024,textLeft=16*1024*1024,last=performance.now();
 const fits=files.reduce((s,f)=>s+f.size*2,0)<=textLeft;
 async function textAt(i){
  if(texts.has(i))return texts.get(i);
  try{
   const raw=core.decodeSource(await files[i].arrayBuffer());
   const rev=out.map.reverse[i];
   if(!rev.readable){
    const overview=core.sourceOverview(raw);
    rev.overview=overview.text;rev.overviewLine=overview.line;rev.readable=true;
   }
   const v=core.csvNorm(raw),size=v.length*2+128;
   if(size<=textLeft){texts.set(i,v);textLeft-=size}
   return v;
  }catch(e){throw Error(names[i]+' / '+e.message)}
 }
 const matched=(text,i,key)=>!!key&&(core.contains(text,key,true)||core.contains(paths[i],key,true));
 const bit=(mask,i)=>mask[i>>3]&(1<<(i&7));
 async function* rows(start,end,stop,show=null){
  // For large trees, prefetch a limited number of term masks per source
  // disk read. Never span a document boundary or postpone the first record.
  for(let j=start;j<end;){
   stop();
   let next=j,block=new Map(),todo=new Map();
   do{
    for(const term of out.map.chapters[next].terms){
     const key=core.csvNorm(term);
     if(block.has(key))continue;
     let m=masks.get(key);
     if(!m){m=new Uint8Array(stride);todo.set(key,m)}
     block.set(key,m);
    }
    next++;
   }while(!fits&&j>0&&next<end&&next-j<256&&block.size*(stride+128)<1048576);
   if(todo.size||!out.map.reverse[0].readable){
    for(let i=0;i<files.length;i++){
     stop();
     if(performance.now()-last>80){if(show)show(i);await tick();stop();last=performance.now()}
     const text=await textAt(i);
     for(const [key,m] of todo)if(matched(text,i,key))m[i>>3]|=1<<(i&7);
    }
    for(const [key,m] of todo){
     const size=key.length*2+stride+192;
     if(size<=left){masks.set(key,m);left-=size}
    }
   }
   for(;j<next;j++){
    stop();
    const c=out.map.chapters[j],vectors=c.terms.map(t=>block.get(core.csvNorm(t))),links=[];
    for(let i=0;i<files.length;i++){
     const ids=[];
     for(let k=0;k<vectors.length;k++)if(bit(vectors[k],i))ids.push(k);
     if(ids.length)links.push(recoveredLink(out,i,{j,ids},false));
    }
    yield {...c,links};
   }
  }
 }
 async function* reverse(i){
  let raw;
  for(let j=0;j<out.rows.length;j++){
   const terms=out.map.chapters[j].terms,ids=[];
   for(let k=0;k<terms.length;k++){
    const key=core.csvNorm(terms[k]),v=masks.get(key);
    if(!v&&raw===undefined)raw=await textAt(i);
    if(v?bit(v,i):matched(raw,i,key))ids.push(k);
   }
   if(ids.length)yield {j,ids};
  }
 }
 return {rows,reverse,release(){texts.clear();textLeft=0}};
}
async function directFinalCSVs(out,names,note){
 const ja=lang==='ja',total=out.map.chapters.length;
 const index=out.direct=directIndex(out,names);
 const used=new Set(),dirs=new Set();
 let first=0,committed=0,matched=0,pairs=0;
 state.sourceNames=names.slice();
 const desc=()=> (ja?'保存確定 ':'Saved ')+fmt(committed)+' / '+fmt(total)+(ja?' 行':' rows');
 try{
  while(first<total){
   check();
   const doc=out.map.chapters[first].file;
   let end=first+1;
   while(end<total&&out.map.chapters[end].file===doc)end++;
   const entry=await newDesignFile(out,doc,used,dirs);
   let writer=null,offset=0,lastCommit=performance.now(),stamp;
   const progress=()=>{note.textContent=out.path+' / '+entry.name+' / '+desc();
    updateStage('mappingStage',Math.floor(99*committed/total),entry.name+' / '+desc());renderStats()};
   async function open(){
    if(offset){
     const live=await entry.handle.getFile();
     if(live.size!==offset||live.lastModified!==stamp)throw Error(entry.name+(ja?' が外部で変更されました':' changed externally'));
    }
    writer=await entry.handle.createWritable({keepExistingData:offset>0});
    if(offset)await writer.seek(offset);
    else{
     const header=utf8.encode(core.csvString([forwardHeader()]));
     await writer.write(header);offset=header.length;
    }
   }
   async function commit(){
    await writer.close();writer=null;
    const f=await entry.handle.getFile();
    if(f.size!==offset)throw Error('CSV size mismatch: '+entry.name);
    stamp=f.lastModified;entry.file=f;out.pendingCsv=null;
    committed=out.rows.length;out.matched=matched;out.count=pairs;
    lastCommit=performance.now();progress();
   }
   try{
    progress();
    const scanning=i=>updateStage('mappingStage',Math.floor(99*committed/total),
     desc()+' / '+(ja?'照合中 ソース ':'Scanning source ')+(i+1)+' / '+names.length+' / '+entry.name);
    for await(const row of index.rows(first,end,check,scanning)){
     check();
     if(!writer)await open();
     const data=utf8.encode('\r\n'+core.csvString([forwardValues(row,out.rows.length===first)]).slice(1));
     await writer.write(data);
     out.rows.push({ref:entry,start:offset+2,end:offset+data.length});offset+=data.length;
     pairs+=row.links.length;if(row.links.length)matched++;
     if(out.rows.length===first+1||out.rows.length===end||out.rows.length-committed>=25||performance.now()-lastCommit>=3000||
        (out.rows.length>first+1&&(out.rows.length-(first===0?1:first))%256===0)){
      await commit();await tick();
     }
    }
   }catch(e){
    try{if(writer&&e.message==='__cancel__'&&out.rows.length>committed)await commit()}
    finally{if(writer)try{await writer.abort()}catch{}}
    throw Error(entry.name+' / '+e.message,{cause:e});
   }
   out.docs.set(doc,entry);log('CSV '+entry.name+' / '+(end-first)+' '+desc());first=end;
  }
  out.log=true; // Enables disk-based previews and exports. No Matches.csv is created.
  state.processedSources=names.slice();state.csvMatched=matched;state.csvHitCount=pairs;
  note.textContent=t('csvSaved')+' '+out.path+' / '+t('docOutputs')+' '+out.docs.size+' / '+desc();
  updateStage('done',100,note.textContent);log(note.textContent);
 }catch(e){
  out.rows.length=committed;
  const stopped=e.message==='__cancel__'||e.cause?.message==='__cancel__';
  const cleanup=await cleanupPending(out);
  note.textContent=(stopped?t('stopped'):t('failed')+' '+e.message)+' / '+out.path+' / '+desc()+
   (ja?'（途中結果）':' (partial)')+cleanup;
  updateStage(stopped?'stopped':'failed',Math.floor(99*committed/total),note.textContent);log(note.textContent);
 }finally{index.release()}
}

async function runCsv(){
 if(busy||selecting||!sourceFiles.size||!csvRecords.length)return;
 const manifest=sourceManifest(),names=manifest.map(x=>x.file),groups=new Map;
 for(let r of csvRecords){if(!groups.has(r.file))groups.set(r.file,[]);groups.get(r.file).push(r)}
 const records=[...groups.values()].flat(),old=state,previous=diskResults.get(old);
 const direct=$('directCsv').checked;
 const resume=!direct&&state.csvMode&&state.finalStage!=='done'&&sameCsvRecords(state.csvRecords,records)&&sameSourceManifest(state.sourceManifest,manifest)&&(!previous||previous.log);
 if(state.csvMode&&state.finalStage!=='done'&&state.chapterMap?.chapters.length&&!resume&&!confirm(t('csvRestartConfirm')))return;
 const note=$('resultSaveStatus');let out;
 const folderAdvice=lang==='ja'?' 保存できない場合はデスクトップ内などに結果専用フォルダーを作り、そのフォルダーを選択してください。':' If access is denied, create and select a dedicated results subfolder.';
 selecting=true;renderFiles();note.textContent=resultFolderHint()+folderAdvice;
 try{out=await createOutput()}catch(e){note.textContent=(e.name==='AbortError'?t('csvSaveCancelled'):t('csvSaveFailed')+' '+e.message)+folderAdvice;return}
 finally{selecting=false;renderFiles()}
 busy=true;cancelled=false;$('lang').disabled=true;keywordDraft=null;keywordNotice=null;selected={source:'',sourceId:'',doc:'',start:0,end:0,index:'',target:'',paired:false};
 state={csvMode:true,batch:true,csvRecords:records,sourceManifest:manifest,processedSources:[],sources:[],index:[],matches:[],keywords:[],sourceText:{},sourceNames:[],docNames:[...groups.keys()],requestedSourceNames:names,requestedDocNames:[...groups.keys()],reviews:{},logEntries:[],elapsedMs:0};
 state.chapterMap={chapters:records.map((r,i)=>({id:'C'+String(i+1).padStart(6,'0'),file:r.file,num:r.number,name:r.name,recordKind:r.kind,refNumber:r.refNumber,refName:r.refName,label:csvLabel(r),tocPage:r.page,terms:r.terms,links:[]})),reverse:names.map((file,i)=>({file,source:'P'+String(i+1).padStart(6,'0'),readable:false,overview:'',chapters:[]}))};
 logs=[];$('logs').textContent='';
 Object.assign(out,{map:state.chapterMap,hits:new Uint8Array(records.length),matched:0,chunk:Math.max(512,Math.min(32768,Math.floor(2097152/names.length)))});
 diskResults.set(state,out);note.textContent=t('csvWriting')+' '+out.path;
 setTab('chapters');renderFiles();syncMaps();renderResults();renderStats();renderPreview();
 let start=performance.now(),errors=0;
 const timer=setInterval(()=>{elapsedMs=performance.now()-start;$('elapsed').textContent=t('elapsed')+' '+(elapsedMs/1000).toFixed(2)+' s'},100);
 const completed=new Set(resume?old.processedSources:[]);
 try{
  if(direct){await directFinalCSVs(out,names,note);return}
  await startMatchLog(out);note.textContent+=' / '+out.logName;
  for(const [i,file] of names.entries()){
   check();updateStage('mappingStage',Math.floor(98*state.processedSources.length/names.length),file);await tick();check();
   const rev=out.map.reverse[i],begin=out.offset,before=out.count;
   if(completed.has(file)){
    const prior=old.chapterMap.reverse[i];rev.overview=prior.overview;rev.overviewLine=prior.overviewLine;
    if(previous){for await(let hit of sourceHits(previous,i))await writeHit(out,hit.j,rev,hit.ids)}
    else for(const ch of prior.chapters){
     let j=Number(ch.chapter.slice(1))-1;
     await writeHit(out,j,rev,ch.evidence.map(e=>records[j].terms.indexOf(e.value)));
    }
   }else{
    let text;
    try{
     const raw=core.decodeSource(await sourceFiles.get(file).arrayBuffer());check();
     const overview=core.sourceOverview(raw);rev.overview=overview.text;rev.overviewLine=overview.line;text=core.csvNorm(raw);
    }catch(e){if(e.message==='__cancel__')throw e;errors++;log('ERROR SRC '+file+': '+e.message);continue}
    const fileText=core.csvNorm(file),tested=new Map;let lastYield=performance.now();
    for(let [j,r] of records.entries()){
     check();const ids=[];
     for(let [k,term] of r.terms.entries()){
      const key=core.csvNorm(term);
      let hit=tested.get(key);
      if(hit===undefined){
       hit=!!key&&(core.contains(text,key,true)||core.contains(fileText,key,true));
       if(tested.size<4096&&key.length<=128)tested.set(key,hit);
      }
      if(hit)ids.push(k);
      if(performance.now()-lastYield>=40){await tick();check();lastYield=performance.now()}
     }
     check();if(ids.length)await writeHit(out,j,rev,ids);
    }
    text='';check();
   }
   out.segments[i]=[begin,out.offset];rev.readable=true;
   state.processedSources.push(file);state.sourceNames.push(file);
   log('CSV SRC '+file+' / '+(out.count-before)+' records');renderStats();
  }
  await closeLog(out);check();
  if(errors){updateStage('stopped',Math.floor(98*state.sourceNames.length/names.length),t('errors'));note.textContent=t('csvPartial')+' '+out.path+' / '+out.logName}
  else{
   updateStage('csvWriting',99);await saveDesignCSVs(out);
   state.csvMatched=out.matched;state.csvHitCount=out.count;
   const saved=[out.logName];
   for(const doc of out.docs.values()){if(saved.length===4){saved.push('…');break}saved.push(doc.name)}
   note.textContent=t('csvSaved')+' '+out.path+' / '+t('docOutputs')+' '+out.docs.size+' / '+saved.join(lang==='ja'?'、':', ');
   updateStage('done',100,note.textContent);log(note.textContent);
  }
 }catch(e){
  let stopped=e.message==='__cancel__';
  if(stopped&&out.writer){
   try{await out.writer.truncate(out.segments.at(-1)?.[1]??out.headerSize);out.offset=out.segments.at(-1)?.[1]??out.headerSize;await closeLog(out)}
   catch(err){e=err;stopped=false}
  }
  if(out.writer)try{await out.writer.abort()}catch{}
  if(stopped&&out.log){
   out.hits.fill(0);out.matched=0;out.count=0;
   for(let i=0;i<out.segments.length;i++)for await(let {j} of sourceHits(out,i)){if(!out.hits[j]){out.hits[j]=1;out.matched++}out.count++}
  }
  const cleanup=await cleanupPending(out);
  note.textContent=(stopped?t('csvPartial'):t('csvSaveFailed'))+' '+out.path+' / '+(stopped?(out.logName||''):e.message)+cleanup;
  updateStage(stopped?'stopped':'failed',progressN,note.textContent);log(note.textContent);
 }finally{
  clearInterval(timer);elapsedMs=state.elapsedMs=performance.now()-start;busy=false;$('lang').disabled=false;
  state.finalStage=stage;state.progressN=progressN;state.logEntries=[...logs];renderFiles();syncMaps();renderStats();await renderResults();renderPreview();updateStage(stage,progressN,progressDetail);
 }
}
$('csvRun').onclick=runCsv;
// Metadata-only pass followed by a one-chapter-at-a-time body pass.
// Keep a small reusable cache of extracted source descriptors, never source
// code. Oversize/uncached sources are read one at a time on demand.
async function runBatch(){
 if(selecting||busy)return;
 let manual=core.manualKeywords($('keywordInput').value),sourceNames=[...sourceFiles.keys()].sort((a,b)=>a.localeCompare(b)),docNames=[...docFiles.keys()].sort((a,b)=>a.localeCompare(b)),rules=core.dict($('dict').value),specialistText=$('specialistInput').value,approved=$('specialistApproved').checked===true?core.manualKeywords(specialistText):[],options={...analysisOptions(),approved:approved.length>0};
 busy=true;cancelled=false;keywordDraft=null;keywordNotice=null;selected={source:'',sourceId:'',doc:'',start:0,end:0,index:'',target:'',paired:false};
 state={batch:true,sources:[],index:[],matches:[],keywords:cloneTerms(manual),sourceText:{},sourceNames:[],docNames:[],requestedSourceNames:sourceNames,requestedDocNames:docNames,mappingRules:$('dict').value,analysisOptions:options,specialistText,specialistApproved:options.approved,approvedTerms:cloneTerms(approved),reviews:{},logEntries:[],elapsedMs:0};
 logs=[];$('logs').textContent='';setTab('chapters');renderFiles();syncMaps();renderResults();renderStats();renderPreview();
 let start=performance.now(),errors=0,chapters=[],readable=new Set,unreadable=new Set,summaries=new Map,sourceIds=new Map(sourceNames.map((f,i)=>[f,'P'+String(i+1).padStart(6,'0')])),cache=new Map,cacheBytes=0,cacheLimit=16*1024*1024,peakChapterRows=0,chapterSections=0,sourceReads=0,timer=setInterval(()=>{elapsedMs=performance.now()-start;$('elapsed').textContent=t('elapsed')+' '+(elapsedMs/1000).toFixed(2)+' s'},100);
 try{
  for(let [i,name] of docNames.entries()){check();updateStage('indexing',Math.floor(99*i/docNames.length),name);await tick();check();let docChapters=null,plan=null,totalBlocks=1;
   try{for await(let item of core.streamChapters(docFiles.get(name),name,zip,'D'+(i+1),check)){
    check();
    if(item.kind==='plan'){plan=item.entries;totalBlocks=Math.max(1,item.totalBlocks);let empty=core.createChapterMapper([],approved,rules,800,options);empty.mapEntries(name,plan.map(e=>({...e,rows:[]})));docChapters=empty.finish().chapters;continue}
    chapterSections++;peakChapterRows=Math.max(peakChapterRows,item.rows.length);let entries=item.indices.map(k=>({...plan[k],rows:item.rows})),label=entries[0]?.label||name;
    for(let [j,file] of sourceNames.entries()){check();if(j%16===0){updateStage('mappingStage',Math.min(99,Math.floor(99*(i+Math.min(1,item.ordinal/totalBlocks))/docNames.length)),name+' / '+label+' / '+file);await tick();check()}if(unreadable.has(file))continue;
     let pair=core.createChapterMapper([file],approved,rules,800,options),info=cache.get(file);
     if(!info)try{let code=core.decodeSource(await sourceFiles.get(file).arrayBuffer());sourceReads++;info=pair.prepareSource({id:sourceIds.get(file),file,code});if(!readable.has(file)){readable.add(file);state.sourceNames.push(file);summaries.set(file,info.overview);log('SRC '+file)}let size=core.preparedSize(info);if(cacheBytes+size<=cacheLimit){cache.set(file,info);cacheBytes+=size}}catch(e){errors++;unreadable.add(file);log('ERROR SRC '+file+': '+e.message);continue}
     pair.addPreparedSource(info);pair.mapEntries(name,entries);let mapped=pair.finish().chapters;for(let [k,c] of mapped.entries())for(let link of c.links)docChapters[item.indices[k]].links.push(link)
    }
   }
   state.docNames.push(name);log('DOC '+name+' / '+(docChapters?.length||0)+' chapters')
   }catch(e){if(e.message==='__cancel__')throw e;errors++;log('ERROR DOC '+name+': '+e.message);let empty=core.createChapterMapper([],approved,rules,800,options);empty.mapDocument(name,[]);docChapters=empty.finish().chapters}
   for(let c of docChapters||[]){c.id='C'+String(chapters.length+1).padStart(6,'0');chapters.push(c)}renderStats()
  }
  check();let byFile=new Map(sourceNames.map(f=>[f,[]]));for(let c of chapters)for(let link of c.links)byFile.get(link.file).push({chapter:c.id,file:c.file,num:c.num,name:c.name,label:c.label,origin:c.origin,headingDoc:c.headingDoc,confidence:link.confidence,overview:link.overview,overviewLine:link.overviewLine,evidence:link.evidence});
  state.chapterMap={chapters,reverse:sourceNames.map(file=>({file,source:readable.has(file)?sourceIds.get(file):'',readable:readable.has(file),overview:summaries.get(file)?.text||'',overviewLine:summaries.get(file)?.line||0,chapters:byFile.get(file)}))};state.batchMetrics={chapterSections,peakChapterRows,sourceReads,cacheEntries:cache.size,estimatedCacheBytes:cacheBytes,estimatedCacheLimit:cacheLimit};state.elapsedMs=elapsedMs=performance.now()-start;updateStage('done',100,errors?t('errors'):'');log('BATCH '+chapters.length+' chapters / '+sourceNames.length+' files / '+errors+' read errors; peak chapter rows '+peakChapterRows+' / source reads '+sourceReads);
 }catch(e){updateStage(e.message==='__cancel__'?'stopped':'failed',progressN,e.message==='__cancel__'?'':e.message);log(e.message);state.elapsedMs=performance.now()-start}
 finally{cache.clear();clearInterval(timer);busy=false;state.logEntries=[...logs];state.finalStage=stage;state.progressN=progressN;renderFiles();syncMaps();renderStats();renderResults();renderPreview()}
}
function buildChapterMap(sources,terms){return core.chapterTrace(sources,state.index,state.requestedDocNames||state.docNames,state.requestedSourceNames||state.sourceNames,terms,core.dict(state.mappingRules??$('dict').value),state.analysisOptions||analysisOptions())}
function syncMaps(){for(let b of document.querySelectorAll('[data-tab]'))b.disabled=!!state.batch&&!['chapters','reverse'].includes(b.dataset.tab);sourceMap=new Map(state.sources.map(s=>[s.id,s]));docMap=new Map(state.index.map(d=>[d.id,d]));populateSelect('sourcePick',state.sourceNames,selected.source);populateSelect('docPick',state.docNames,selected.doc);selected.source=$('sourcePick').value;if(selected.paired&&!selected.index){$('docPick').value='';selected.doc=''}else selected.doc=$('docPick').value;populateRanges();updateKeywordControls()}
function populateSelect(id,names,sel){let el=$(id);el.replaceChildren(node('option',t('choose')));el.firstChild.value='';for(let n of names){let o=node('option',n);o.value=n;el.append(o)}el.value=names.includes(sel)?sel:(names[0]||'')}
const columns={trace:['filename','name','matched','passage','docName','headingNumber','head','table','figure','lines','type','terms','summary','score','status','review'],sources:['id','filename','name','lines','summary','terms','passage'],index:['id','docName','headingNumber','head','table','figure','type','location','passage'],chapters:['docName','chapterNumber','chapterName','headingOrigin','tocPage','implementationFiles','programOverview','mappingEvidence','mappingStatus'],reverse:['filename','programOverview','designChapters','mappingEvidence','mappingStatus']};
const widths={trace:[180,145,170,255,220,105,240,235,215,75,105,265,380,70,150,140],sources:[100,210,160,85,350,300,420],index:[100,220,105,260,225,215,100,180,420],chapters:[210,90,230,165,75,245,340,440,150],reverse:[235,340,420,515,170]};
const csvColumns=['docName','csvRecordType','chapterNumber','chapterName','csvRefNo','csvRefName','tocPage','csvTerms','implementationFiles','programOverview','mappingEvidence','mappingStatus'];
const csvWidths=[210,90,100,240,105,240,85,280,245,340,440,150];
function activeColumns(key){return state.csvMode&&key==='chapters'?csvColumns:columns[key]}
function activeWidths(key){return state.csvMode&&key==='chapters'?csvWidths:widths[key]}
function kindLabel(k){return t(({heading:'csvHeading',figure:'csvFigure',table:'csvTable',document:'csvDocument'})[k]||'csvDocument')}
function captions(d,k){return [d?.[k+'Num'],d?.[k+'Name']].filter(Boolean).join(' ')}
function matchedTerms(s,d){return s&&d?s.terms.filter(([k])=>core.contains(core.norm(d.text),k)).map(([k])=>k):[]}
function originalTerms(s,d){return matchedTerms(s,d).map(k=>{let r=core.findTermRange(d.text,k);return [k,r?d.text.slice(r[0],r[1]):null]})}
function chapterLabel(c){return c.label||[c.num,c.name].filter(Boolean).join(' ')||t(c.origin)}
function mapStatus(r,reverse=false){let links=reverse?r.chapters:r.links;return links.length?t(links.every(x=>x.confidence==='nameOnly')?'nameOnly':'mappingCandidate'):''}
function evidenceText(e){return t(e.kind)+': '+e.value+(e.sourceValue&&core.norm(e.sourceValue)!==core.norm(e.value)?' ⇔ '+e.sourceValue:'')+(e.sourceLine?' / '+t('sourceLine')+' '+e.sourceLine:'')+(e.location?' / '+e.location:'')+(e.passage?' / '+e.passage:'')}
function mapValues(r,reverse=false){if(reverse)return [r.file,r.overview||'',r.chapters.map(c=>c.file+' / '+chapterLabel(c)+(c.confidence==='nameOnly'?' ('+t('nameOnly')+')':'')).join('\n'),r.chapters.map(c=>c.file+' / '+chapterLabel(c)+'：'+c.evidence.map(evidenceText).join(' ; ')).join('\n'),mapStatus(r,true)];let prefix=state.csvMode?[r.file,kindLabel(r.recordKind),r.num,r.name,r.refNumber,r.refName,r.tocPage,(r.terms||[]).join('\n')]:[r.file,r.num,r.name||chapterLabel(r),t(r.origin),r.tocPage];return [...prefix,r.links.map(x=>x.file+(x.confidence==='nameOnly'?' ('+t('nameOnly')+')':'')).join('\n'),r.links.filter(x=>x.overview).map(x=>x.file+'：'+x.overview).join('\n'),r.links.map(x=>x.file+'：'+x.evidence.map(evidenceText).join(' ; ')).join('\n'),mapStatus(r)]}
function mappingRows(reverse=false){return reverse?(state.chapterMap?.reverse||[]):(state.chapterMap?.chapters||[])}
function renderMappingCell(td,r,key,v){td.className='chapter-cell';if(state.batch){td.textContent=v;return}if(tab==='chapters'){
 if(['docName','chapterName'].includes(key)&&r.headingDoc&&docMap.has(r.headingDoc)){td.append(link(v,()=>goDoc(docMap.get(r.headingDoc))));return}
 if(key==='implementationFiles'){for(let x of r.links){let b=link(x.file+(x.confidence==='nameOnly'?' ('+t('nameOnly')+')':''),()=>goMapping(x.source,x.evidence[0]));b.className+=' mapping-link';td.append(b)}return}
 if(key==='mappingEvidence'){for(let x of r.links){td.append(node('strong',x.file));for(let e of x.evidence){let b=link(evidenceText(e),()=>goMapping(x.source,e));b.className+=' mapping-link';td.append(b)}}return}
 }else{
 if(key==='filename'&&r.source&&sourceMap.has(r.source)){td.append(link(v,()=>goSource(sourceMap.get(r.source))));return}
 if(key==='designChapters'){for(let c of r.chapters){let b=link(c.file+' / '+chapterLabel(c)+(c.confidence==='nameOnly'?' ('+t('nameOnly')+')':''),()=>goMapping(r.source,c.evidence[0]));b.className+=' mapping-link';td.append(b)}return}
 if(key==='mappingEvidence'){for(let c of r.chapters){td.append(node('strong',c.file+' / '+chapterLabel(c)));for(let e of c.evidence){let b=link(evidenceText(e),()=>goMapping(r.source,e));b.className+=' mapping-link';td.append(b)}}return}
 }td.textContent=v}
function vals(r){if(tab==='chapters'||tab==='reverse')return mapValues(r,tab==='reverse');if(tab==='sources')return [r.id,r.file,sid(r),r.start+'–'+r.end,summary(r),r.terms.map(x=>x[0]).join('、'),r.excerpt];if(tab==='index')return [r.id,r.file,r.headingNum||'',r.headingPath,captions(r,'table'),captions(r,'figure'),t(r.type),r.loc,r.text];let s=sourceMap.get(r.source),d=docMap.get(r.doc);return [r.file,sid(s),r.term,d?.text||'',r.design,d?.headingNum||'',d?.headingPath||'',captions(d,'table'),captions(d,'figure'),s.start+'–'+s.end,d?t(d.type):'',s.terms.map(x=>x[0]).join('、'),summary(s),String(r.score),t(r.status),state.reviews[r.source+'/'+r.doc]||'']}
function link(text,fn){let b=node('button',text,'link');b.addEventListener('click',fn);return b}
function chip(k,hit){return node('span',k,'term-chip'+(hit?' hit':''))}
function abbreviate(el,text){el.className+=(el.className?' ':'')+'clip';el.setAttribute('title',text);return el}
let pageGeneration=0;
function renderResults(){
 syncDocExport();const gen=++pageGeneration,out=diskResults.get(state);
 if(out?.log&&state.finalStage==='done'&&['chapters','reverse'].includes(tab)){
  return renderDiskPage(out,gen).catch(e=>{if(gen===pageGeneration)$('exportDocStatus').textContent=t('csvReadFailed')+' '+e.message});
 }
 return renderPage();
}
async function renderDiskPage(out,gen){
 const q=core.norm($('query').value),reverse=tab==='reverse',rows=mappingRows(reverse);
 const indexes=[],visible=new Map();
 for(let i=0;i<rows.length;i++){
  if(gen!==pageGeneration)return;
  if(q){const values=await storedValues(out,i,reverse);if(!core.norm(values.join(' ')).includes(q))continue}
  indexes.push(i);
 }
 if(gen!==pageGeneration)return;
 const p=Math.min(page,Math.max(0,Math.ceil(indexes.length/75)-1));
 for(let i of indexes.slice(p*75,p*75+75)){
  if(gen!==pageGeneration)return;
  const fields=await storedValues(out,i,reverse);
  // Flatten parsed strings. Keep only the on-screen preview of large cells.
  visible.set(rows[i],fields.map(value=>{
   const v=String(value??'');if(v.length<128)return v;
   return new TextDecoder().decode(utf8.encode(v.length>2048?v.slice(0,2048)+'…':v));
  }));
 }
 if(gen===pageGeneration)renderPage({visible,filtered:indexes.map(i=>rows[i])});
}
function headingDepth(number){
 if(/^\(?[0-9]+\)$/.test(String(number||'').normalize('NFKC').trim()))return 4;
 const n=String(number||'').normalize('NFKC').trim().replace(/[.)]$/,'');
 if(/^第.+章$/.test(n))return 1;
 if(/^第.+節$/.test(n))return 2;
 if(/^第.+項$/.test(n))return 3;
 return /^\d+(?:[.\-]\d+)*$/.test(n)?Math.min(9,n.split(/[.\-]/).length):0;
}
function renderPage(disk){syncDocExport();let q=core.norm($('query').value),filter=$('status').value,rows=tab==='trace'?state.matches:tab==='sources'?state.sources:tab==='index'?state.index:mappingRows(tab==='reverse');$('resultHelp').textContent=t(state.csvMode?'csvResumeHelp':state.batch?'batchHelp':tab==='chapters'||tab==='reverse'?'mappingHelp':'resultHelp');currentFiltered=disk?.filtered??rows.filter(r=>{if(tab==='trace'&&filter){let d=docMap.get(r.doc);if(filter==='untitled'?d?.type!=='cell'||!!d.tableNum:r.status!==filter)return false}return !q||core.norm(vals(r).join(' ')).includes(q)});$('status').disabled=tab!=='trace';let max=Math.max(0,Math.ceil(currentFiltered.length/75)-1);page=Math.min(page,max);let subset=currentFiltered.slice(page*75,(page+1)*75);$('filtered').textContent=fmt(currentFiltered.length)+' / '+fmt(rows.length)+' '+t('matches');$('pageLabel').textContent=(page+1)+' / '+(max+1);$('prev').disabled=page===0;$('next').disabled=page>=max;let el=$('resultsTable');el.replaceChildren();if(!subset.length){el.append(node('div',t('noData'),'empty'));return}let table=node('table'),cg=node('colgroup'),thead=node('thead'),tr=node('tr');activeWidths(tab).forEach(w=>{let c=node('col');c.style.width=w+'px';cg.append(c)});table.style.width=activeWidths(tab).reduce((a,b)=>a+b,0)+'px';table.append(cg);activeColumns(tab).forEach(k=>tr.append(node('th',t(k))));thead.append(tr);table.append(thead);let body=node('tbody');
 let previousFile;
 for(let r of subset){let tr=node('tr');
 const depth=tab==='chapters'&&(!r.recordKind||r.recordKind==='heading')?headingDepth(r.num):0;
 if(tab==='trace'){tr.dataset.source=r.source;tr.dataset.doc=r.doc;markCurrentTrace(tr)}(disk?.visible.get(r)??vals(r)).forEach((v,j)=>{let td=node('td'),key=activeColumns(tab)[j];if(tab==='trace'){let ss=sourceMap.get(r.source),dd=docMap.get(r.doc);if(key==='matched'&&dd){let b=link(undefined,()=>goTrace(r));b.className+=' termcell';for(let k of matchedTerms(ss,dd))b.append(chip(k,true));td.append(b)}else if(key==='passage'&&dd){let b=link(undefined,()=>goTrace(r));high(b,v,matchedTerms(ss,dd));td.append(abbreviate(b,v))}else if(['filename','name','docName'].includes(key)&&v){td.append(link(v,()=>goTrace(r)))}else if(key==='review'){let input=node('input',undefined,'review');input.value=v;input.setAttribute('aria-label',t('review'));input.addEventListener('input',()=>state.reviews[r.source+'/'+r.doc]=input.value);td.append(input)}else if(['summary','terms','head','table','figure'].includes(key)){let b=link(v,()=>goTrace(r));td.append(abbreviate(b,v))}else td.textContent=v}
 else if(tab==='chapters'||tab==='reverse'){
  if(tab==='chapters'&&key==='docName'&&previousFile===r.file){td.title=v}
  else renderMappingCell(td,r,key,v);
  if(depth===1&&(key==='chapterName'||key==='chapterNumber')){td.style.fontWeight='700';td.style.backgroundColor='#e3eff8'}
  if(depth>1&&key==='chapterName')td.style.paddingLeft=(10+14*(depth-1))+'px';
 }else if(tab==='sources'&&['filename','name','terms','summary','passage'].includes(key))td.append(abbreviate(link(v,()=>goSource(r)),v));else if(tab==='index'&&['docName','passage'].includes(key))td.append(abbreviate(link(v,()=>goDoc(r)),v));else td.textContent=v;tr.append(td)});body.append(tr);previousFile=r.file}table.append(body);el.append(table)}
function markCurrentTrace(tr){let active=tab==='trace'&&selected.paired&&!selected.mappingEvidence&&tr.dataset.source===selected.sourceId&&tr.dataset.doc===selected.index;tr.className=active?'current-trace':'';tr.setAttribute('aria-current',active?'true':'false')}
function syncCurrentTrace(){if(tab!=='trace')return;let table=$('resultsTable').firstChild,body=table?.children[2];if(body)for(let tr of body.children)markCurrentTrace(tr)}
function populateRanges(){let el=$('rangePick'),ranges=state.sources.filter(s=>s.file===selected.source);el.replaceChildren();for(let s of ranges){let o=node('option',sid(s)+' ('+s.start+'–'+s.end+')');o.value=s.id;el.append(o)}let s=ranges.find(s=>s.id===selected.sourceId)||ranges[0];selected.sourceId=s?.id||'';selected.start=s?.start||0;selected.end=s?.end||0;el.value=selected.sourceId;el.disabled=ranges.length<=1}
function selectSource(s){selected.source=s.file;selected.sourceId=s.id;selected.start=s.start;selected.end=s.end;$('sourcePick').value=s.file;populateRanges()}
function selectTrace(r){selected.mappingEvidence=null;let s=sourceMap.get(r.source),d=docMap.get(r.doc);selectSource(s);selected.paired=true;selected.index=d?.id||'';selected.target=r.target||'';selected.doc=d?.file||'';$('docPick').value=selected.doc}
function selectInitial(){let r=state.matches.find(x=>x.doc)||state.matches[0];if(r)selectTrace(r)}
function jump(id,view){let r=$(id);if(r)$(view).scrollTop+=r.getBoundingClientRect().top-$(view).getBoundingClientRect().top-12}
function goTrace(r){selectTrace(r);renderPreview();$('viewer').scrollIntoView({behavior:'smooth',block:'start'});jump('line-'+selected.start,'sourceView');if(selected.index)jump('idx-'+selected.index,'docView')}
function goSource(s){selected.mappingEvidence=null;selectSource(s);selected.paired=false;selected.index=selected.target='';renderPreview();$('viewer').scrollIntoView({behavior:'smooth',block:'start'});jump('line-'+s.start,'sourceView')}
function goDoc(d){selected.mappingEvidence=null;selected.doc=d.file;selected.index=d.id;selected.target='';selected.paired=false;$('docPick').value=d.file;renderPreview();$('viewer').scrollIntoView({behavior:'smooth',block:'start'});jump('idx-'+d.id,'docView')}
function goMapping(source,e){let s=sourceMap.get(source),d=docMap.get(e?.doc);if(!s||!d)return;selectSource(s);selected.mappingEvidence=e;selected.paired=true;selected.index=d.id;selected.doc=d.file;selected.target='';$('docPick').value=d.file;renderPreview();$('viewer').scrollIntoView({behavior:'smooth',block:'start'});jump('line-'+(e.sourceLine||s.start),'sourceView');jump('idx-'+d.id,'docView')}
function high(el,text,targets){let raw=String(text),ranges=[...new Set(targets||[])].map(k=>core.findTermRange(raw,k)).filter(Boolean).sort((a,b)=>a[0]-b[0]||a[1]-b[1]),merged=[];for(let r of ranges){let prev=merged.at(-1);if(prev&&r[0]<prev[1])prev[1]=Math.max(prev[1],r[1]);else merged.push([...r])}let p=0;for(let [a,b] of merged){if(a>p)el.append(document.createTextNode(raw.slice(p,a)));el.append(node('mark',raw.slice(a,b)));p=b}if(p<raw.length)el.append(document.createTextNode(raw.slice(p)))}
function renderPreview(){syncCurrentTrace();renderKeywordEditor();$('viewer').hidden=!!state.batch;if(state.batch){for(let id of ['sourceView','docView','keywordView','matchView'])$(id).replaceChildren();return}let sv=$('sourceView'),dv=$('docView'),kv=$('keywordView'),mv=$('matchView');sv.replaceChildren();dv.replaceChildren();kv.replaceChildren();mv.replaceChildren();let code=state.sourceText[selected.source],s=sourceMap.get(selected.sourceId),d=selected.paired?docMap.get(selected.index):null,e=selected.mappingEvidence,terms=e?(e.kind==='nameConceptEvidence'?e.value.split(' + ').map(core.norm):[core.norm(e.value)]):matchedTerms(s,d),hit=new Set(e?[]:terms);$('sourceInfo').textContent=selected.source||'';$('docInfo').textContent=selected.doc||'';
 kv.append(node('h3',t('allKeywords')+(s?' ('+fmt(s.terms.length)+' '+t('rangeCount')+')':'')));if(s){let chips=node('div',undefined,'termcell');for(let [k] of s.terms)chips.append(chip(k,hit.has(k)));kv.append(chips,node('div',summary(s),'summarytext'));if(!s.terms.length)kv.append(node('div',t('keywordNoTerms'),'muted'));if(terms.length&&!e)kv.append(node('div',t('sourceMatched'),'muted'))}else kv.append(node('div',t('noRange'),'muted'));
 mv.append(node('h3',t(e?'mappingEvidence':'matchEvidence')+(selected.paired?' ('+fmt(terms.length)+' '+t('matchCount')+')':'')));if(d&&s){if(e){mv.append(node('div',evidenceText(e),'summarytext'))}else for(let [k,actual] of originalTerms(s,d)){let m=node('div',undefined,'mapping');m.append(chip(k,true),node('span','→'),actual===null?node('span',t('locationMissing'),'muted'):node('mark',actual));mv.append(m)}let meta=[d.headingPath,captions(d,'table'),captions(d,'figure'),t(d.type)].filter(Boolean).join(' · ');mv.append(node('div',meta,'summarytext'));let text=node('p',undefined,'matchtext');high(text,d.text,terms);mv.append(text)}else mv.append(node('div',t(selected.paired?'noMatch':'selectMatch'),'muted'));
 if(code===undefined)sv.append(node('div',t('empty'),'empty'));else {let pre=node('pre');code.replace(/\r\n?/g,'\n').split('\n').forEach((line,i)=>{let n=i+1,active=selected.start<=n&&n<=selected.end,x=node('span',undefined,'line'+(active?' selected':''));x.id='line-'+n;x.append(node('span',String(n),'ln'));high(x,line,active?(e?[core.norm(e.sourceValue||e.value)]:terms):[]);pre.append(x)});sv.append(pre)}
 let rows=state.index.filter(d=>d.file===selected.doc);if(!rows.length)dv.append(node('div',t('empty'),'empty'));else for(let d of rows){let x=node('div',undefined,'docpart '+d.type+(d.id===selected.index?' focus':''));x.id='idx-'+d.id;if(d.type==='cell'||d.type==='figureCaption'||d.type==='tableCaption')x.append(node('div',[d.loc,captions(d,'table'),captions(d,'figure')].filter(Boolean).join(' · '),'muted'));high(x,d.text,d.id===selected.index?terms:[]);dv.append(x)}}
$('sourcePick').addEventListener('change',()=>{selected.mappingEvidence=null;selected.source=$('sourcePick').value;selected.sourceId='';selected.paired=false;selected.index=selected.target='';populateRanges();renderPreview()});$('rangePick').addEventListener('change',()=>{let s=sourceMap.get($('rangePick').value);if(s){goSource(s)}});$('docPick').addEventListener('change',()=>{selected.mappingEvidence=null;selected.doc=$('docPick').value;selected.paired=false;selected.index=selected.target='';renderPreview()});
function setTab(next){tab=next;page=0;for(let x of document.querySelectorAll('[data-tab]'))x.classList.toggle('active',x.dataset.tab===tab)}for(let b of document.querySelectorAll('[data-tab]'))b.onclick=()=>{if(b.disabled)return;setTab(b.dataset.tab);renderResults()};$('query').oninput=$('status').onchange=()=>{page=0;renderResults()};$('prev').onclick=()=>{page--;renderResults()};$('next').onclick=()=>{page++;renderResults()};$('run').onclick=run;$('runBatch').onclick=runBatch;$('cancel').onclick=()=>cancelled=true;$('clear').onclick=()=>{if(!confirm(t('clearConfirm')))return;folderNotice('');sourceFiles.clear();docFiles.clear();invalidateSavedCSV();csvRecords=[];$('resultSaveStatus').textContent='';$('csvStatus').textContent='';$('specialistInput').value='';$('specialistApproved').checked=false;$('specialistStatus').textContent='';keywordDraft=null;keywordNotice=null;selected={source:'',sourceId:'',doc:'',start:0,end:0,index:'',target:'',paired:false};state={sources:[],index:[],matches:[],sourceText:{},sourceNames:[],docNames:[],reviews:{}};setTab('trace');logs=[];$('logs').textContent='';elapsedMs=0;updateStage('idle',0);syncMaps();renderFiles();renderStats();renderResults();renderPreview()};
function download(bytes,name,type){let a=node('a');a.href=URL.createObjectURL(bytes instanceof Blob?bytes:new Blob([bytes],{type}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function syncDocExport(){
 let el=$('exportDoc'),show=tab==='chapters';el.hidden=$('exportDocLabel').hidden=!show;el.disabled=$('exportCSV').disabled;
 if(exportDocMap===state.chapterMap&&exportDocLang===lang)return;
 let previous=exportDocMap===state.chapterMap?el.value:'';if(exportDocMap!==state.chapterMap)$('exportDocStatus').textContent='';exportDocMap=state.chapterMap;exportDocLang=lang;exportDocNames=[...new Set(mappingRows().map(r=>r.file))];
 let all=node('option',t('exportAllDocs'));all.value='';el.replaceChildren(all);
 for(let name of exportDocNames){let o=node('option',name);o.value=name;el.append(o)}
 el.value=exportDocNames.includes(previous)?previous:exportDocNames.length===1?exportDocNames[0]:'';
}
function safeZipPart(s){s=String(s).replace(/[<>:"/\\|?*\x00-\x1f]/g,'_').replace(/[ .]+$/g,'');if(!s||s==='.'||s==='..')s='_';if(/^(?:CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)/i.test(s))s='_'+s;return s}
function docExportPath(file){let p=String(file).replace(/\\/g,'/').split('/').filter(Boolean).map(safeZipPart);if(!p.length)p=['Document'];return p}
function docCsvName(file){return docExportPath(file).at(-1)+'_Traceability.csv'}
function exportDocumentCSV(){
 let rows=mappingRows(),header=forwardHeader(),requested=$('exportDoc').value;
 let grouped=new Map;for(let r of rows){if(requested&&r.file!==requested)continue;if(!grouped.has(r.file))grouped.set(r.file,[]);grouped.get(r.file).push(r)}
 const csv=rs=>core.csvString([header,...rs.map((r,i)=>forwardValues(r,i===0))]);
 if(grouped.size===1){let [file,rs]=grouped.entries().next().value;download(csv(rs),docCsvName(file),'text/csv;charset=utf-8');return}
 if(!grouped.size)return;
 // Archive names retain relative folders. Avoid case-insensitive collisions and
 // paths that escape the archive. Grouped rows are references, not text copies.
 function* entries(){let used=new Set,dirs=new Set;
  for(let [file,rs] of grouped){let p=docExportPath(file),base=p.pop(),prefix='';
   for(let part of p){let entry=prefix+part,k=2;while(used.has(entry.toLowerCase()))entry=prefix+part+'_'+k++;dirs.add(entry.toLowerCase());prefix=entry+'/'}
   let name=prefix+base+'_Traceability.csv',k=2;while(used.has(name.toLowerCase())||dirs.has(name.toLowerCase()))name=prefix+base+'_'+k+++'_Traceability.csv';
   used.add(name.toLowerCase());yield [name,csv(rs)];
  }
 }
 download(zip.writeBlob(entries()),'Traceability.zip','application/zip');
}
function exportMappingRows(reverse=false){let key=reverse?'reverse':'chapters';return [activeColumns(key).map(t),...mappingRows(reverse).map(r=>mapValues(r,reverse))]}
function exportRows(){let old=tab;tab='trace';let rows=[[t('id')+' (source)',t('id')+' (design)',...columns.trace.map(t),t('originalText')],...state.matches.map(r=>[r.source,r.doc,...vals(r),originalTerms(sourceMap.get(r.source),docMap.get(r.doc)).map(([k,v])=>k+' → '+(v??t('locationMissing'))).join(' / ')])];tab=old;return rows}
async function* outputRows(reverse=false){
 const out=diskResults.get(state);
 if(out?.log&&reverse){
  for(let i=0;i<out.map.reverse.length;i++)yield mapValues(await reverseRecord(out,i),true);
 }else if(out?.log){
  for(let row of out.rows)yield core.parseCsv(await row.ref.file.slice(row.start,row.end).text())[0];
 }else{
  const seen=new Set;
  for(const row of mappingRows(reverse)){
   if(reverse)yield mapValues(row,true);
   else{const first=!seen.has(row.file);seen.add(row.file);yield forwardValues(row,first)}
  }
 }
}
async function withOutputFile(name,write){
 if(busy||selecting)return;
 const note=$('exportDocStatus');note.textContent='';
 if(!globalThis.showSaveFilePicker){note.textContent=t('csvSaveUnsupported');return}
 const format=name.endsWith('.xlsx')?'Excel':name.split('.').pop().toUpperCase();
 const failed=lang==='ja'?format+'保存に失敗しました':format+' export failed';
 let writer,handle;
 busy=true;cancelled=false;$('lang').disabled=true;renderFiles();updateKeywordControls();
 try{
  handle=await globalThis.showSaveFilePicker({suggestedName:name,id:'trace-export'});
  writer=await handle.createWritable();note.textContent=t('csvWriting')+' '+handle.name;
  await write(writer);check();await writer.close();writer=null;note.textContent=t('csvSaved')+' '+handle.name;
 }catch(e){
  if(writer)try{await writer.abort()}catch{}
  note.textContent=(e.name==='AbortError'&&!handle)||e.message==='__cancel__'?t('csvSaveCancelled'):failed+' '+e.message;
  if(handle)try{if(!(await handle.getFile()).size)note.textContent+=(lang==='ja'?' / 空ファイル（使用不可） ':' / Empty file (unusable) ')+handle.name}catch{}
 }finally{busy=false;$('lang').disabled=false;renderFiles();updateKeywordControls()}
}
function saveWorkbook(){
 const sheets=[];
 if(!state.batch){
  async function* traceRows(){
   for(const r of state.matches){
    let previous=tab;tab='trace';let fields;
    try{fields=vals(r)}finally{tab=previous}
    yield [r.source,r.doc,...fields,originalTerms(sourceMap.get(r.source),docMap.get(r.doc)).map(([k,v])=>k+' → '+(v??t('locationMissing'))).join(' / ')];
   }
  }
  sheets.push({name:'Traceability',header:[t('id')+' (source)',t('id')+' (design)',...columns.trace.map(t),t('originalText')],count:state.matches.length,rows:traceRows()});
 }
 sheets.push({name:lang==='ja'?'設計書→実装ファイル':'Design to Source',header:forwardHeader(),hiddenColumns:[2],
  headingColumn:state.csvMode?4:3,
  depth:row=>state.csvMode&&row[2]!==kindLabel('heading')?0:headingDepth(row[state.csvMode?3:2]),
  parallel:state.csvMode?[[9,10,11],[9,11]]:[[7,8,9],[7,9]],repeat:state.csvMode?[1,2,3,4,5,6,7,12]:[1,2,3,4,5,6,10],count:mappingRows().length,rows:outputRows(),widths:state.csvMode?[32,32,12,18,42,14,38,12,42,38,56,78,26]:[32,32,18,42,24,12,38,56,78,26]},
 {name:lang==='ja'?'実装ファイル→設計書':'Source to Design',header:columns.reverse.map(t),parallel:[[2,3]],repeat:[0,4],count:mappingRows(true).length,rows:outputRows(true),widths:[38,56,70,100,28]});
 return withOutputFile('Traceability.xlsx',w=>makeXlsx.stream(w,sheets,zip,check));
}
function reexportDisk(out){
 if(tab==='reverse')return withOutputFile('Traceability.csv',async writer=>{
  await writer.write(core.csvString([columns.reverse.map(t)]));
  for await(let row of outputRows(true)){check();await writer.write('\r\n'+core.csvString([row]).slice(1))}
 });
 const requested=$('exportDoc').value;
 const files=requested?[out.docs.get(requested)]:[...out.docs.values()];
 if(files.length===1)return download(files[0].file,files[0].name,'text/csv;charset=utf-8');
 async function* data(file){for(let p=0;p<file.size;p+=65536){check();yield new Uint8Array(await file.slice(p,p+65536).arrayBuffer())}}
 return withOutputFile('Traceability.zip',writer=>zip.streamZip(writer,files.map(x=>[x.path,data(x.file)])));
}
// Serialize checkpoints in row order without constructing a second match graph.
function saveReport(out){
 return withOutputFile('TraceabilityReport.html',async w=>{
  const copy=original.cloneNode(true);copy.querySelector('#embedded').textContent='__TRACE_DATA_14__';
  copy.querySelector('#dictionaryData').textContent=JSON.stringify($('dict').value).replace(/</g,'\\u003c');
  const html='<!doctype html>\n'+copy.outerHTML,at=html.indexOf('__TRACE_DATA_14__');
  if(at<0)throw Error('Missing report marker');
  const json=v=>JSON.stringify(v).replace(/</g,'\\u003c');
  const {chapterMap,...metadata}=state;
  await w.write(html.slice(0,at)+json({...metadata,lang}).slice(0,-1)+',"chapterMap":{"chapters":[');
  let n=0;
  for await(let row of forwardRecords(out,check))await w.write((n++?',':'')+json(row));
  await w.write('],"reverse":[');
  for(let i=0;i<out.map.reverse.length;i++){check();await w.write((i?',':'')+json(await reverseRecord(out,i)))}
  await w.write(']}}'+html.slice(at+'__TRACE_DATA_14__'.length));
 });
}
$('exportHTML').onclick=()=>{const out=diskResults.get(state);if(out?.log)return saveReport(out);let copy=original.cloneNode(true);copy.querySelector('#embedded').textContent=JSON.stringify({...state,lang}).replace(/</g,'\\u003c');copy.querySelector('#dictionaryData').textContent=JSON.stringify($('dict').value).replace(/</g,'\\u003c');download('<!doctype html>\n'+copy.outerHTML,'TraceabilityReport.html','text/html;charset=utf-8')};
$('exportCSV').onclick=()=>{if($('exportCSV').disabled)return;try{const out=diskResults.get(state);if(out?.log)return reexportDisk(out);if(tab==='chapters')exportDocumentCSV();else{let rows=tab==='reverse'?exportMappingRows(true):exportRows();download(core.csvString(rows),'Traceability.csv','text/csv;charset=utf-8')}$('exportDocStatus').textContent=''}catch(e){$('exportDocStatus').textContent=t('exportDocError')+': '+e.message;log('ERROR CSV EXPORT '+e.message)}};
$('exportXLSX').onclick=saveWorkbook;
$('lang').onchange=setLang;
$('dict').value=JSON.parse($('dictionaryData').textContent);let pre=JSON.parse($('embedded').textContent);if(pre){state=pre;if(state.csvMode){csvRecords=state.csvRecords||[];$('csvStatus').textContent=t('csvLoaded')+' / '+csvRecords.length+' '+t('vocabularyCount')}setAnalysisOptions(state.analysisOptions);$('specialistInput').value=state.specialistText||'';$('specialistApproved').checked=!!state.specialistApproved;if(state.batch)setTab('chapters');lang=pre.lang||'ja';$('lang').value=lang;logs=pre.logEntries||[];$('logs').textContent=logs.join('\n');elapsedMs=pre.elapsedMs||0;updateStage(pre.finalStage||'done',pre.progressN??100);syncMaps();selectInitial()}else updateStage('idle',0);setLang();
})();

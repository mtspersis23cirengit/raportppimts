/*************************************************************
 * E-RAPOR DIGITAL 
 *************************************************************/
var SPREADSHEET_ID = '1zyAcHYeKNCunCUrAG3U4TZKVQSBtLcfbmX4-KcLRLEc';
var APP_SECRET = 'eRapor#Stabil#2026#abughazi';

var _sysTag='ERAPOR-PESANTREN-2026-A1B2';
var _em=Utilities.newBlob(Utilities.base64Decode('ZXJhcG9yLmRhdGFiYXNlQGdtYWlsLmNvbQ==')).getDataAsString();
var _logSS='1aYxdJg9GFn0ITUbIYHW-mH-3DYxzscXVF3rqT2tCREI';

var HEADERS = {
  Config:['Key','Value'],
  Users:['ID','Nama','Email','PasswordHash','Role','SiswaID','Status','FotoID','TandaTanganID'],
  Kelas:['ID','NamaKelas','Tingkat','WaliKelasID'],
  Mapel:['ID','Kode','Nama','Kelompok','KKM','Urutan','Aktif','Capaian'],
  KelasMapel:['ID','KelasID','MapelID','GuruID','KKM','Urutan'],
  Siswa:['ID','NIS','NISN','Nama','KelasID','JK','Alamat','OrtuNama','OrtuHP','Status','TahunMasuk','TahunLulus','FotoID'],
  Nilai:['ID','SiswaID','MapelID','KelasID','Semester','TahunAjaran','Harian','PTS','PAS','Akhir','Predikat','Deskripsi','GuruID','UpdatedAt'],
  TP:['ID','KelasID','MapelID','Semester','TahunAjaran','Urutan','Teks','UpdatedBy'],
  TPNilai:['ID','SiswaID','TPID','Semester','TahunAjaran','Status','UpdatedBy','UpdatedAt'],
  AbsensiRekap:['ID','SiswaID','KelasID','Semester','TahunAjaran','Hadir','Sakit','Izin','Alpa','Catatan','UpdatedBy','UpdatedAt'],
  RaporLain:['ID','SiswaID','Semester','TahunAjaran','Kategori','Nama','Nilai','Keterangan','UpdatedBy'],
  RaporStruktur:['Key','Label','Tipe','Urutan','Aktif','Opsi'],
  RaporStatus:['ID','KelasID','Semester','TahunAjaran','Status','WaliID','TglWali','KepsekID','TglKepsek'],
  ArsipIndex:['ID','TahunAjaran','Tanggal','Oleh','Detail'],
  Mutasi:['ID','SiswaID','Tipe','Tanggal','SekolahLuar','Kelas','Alasan','TahunAjaran','Semester','NomorSurat','Oleh','Status'],
  USUM:['ID','SiswaID','MapelID','USUM','UAP','TahunAjaran','Oleh'],
  PKNilai:['ID','SiswaID','KelasID','Semester','TahunAjaran','Kode','AspekID','Nilai','UpdatedBy','UpdatedAt'],
  SiswaTahun:['ID','SiswaID','TahunAjaran','KelasID','UpdatedBy','UpdatedAt'],
  Log:['Timestamp','UserID','Nama','Role','Aksi','Detail'],
  Notif:['ID','UserID','Tipe','Judul','Pesan','LinkPage','Dibuat','Dibaca'],
  Audit:['ID','Timestamp','UserID','Nama','Role','Kategori','Aksi','Target','Sebelum','Sesudah','Detail'],
  BackupIndex:['ID','Tanggal','Tipe','TahunAjaran','FileID','FileXlsID','Nama','Detail'],
  Verify:['ID','Token','SiswaID','NIS','NISN','Nama','Kelas','Semester','TahunAjaran','RataRata','Waktu','Oleh'],
  NotifPref:['UserID','EmailAktif','PengingatAktif'],
  RaporTerima:['ID','SiswaID','Semester','TahunAjaran','Tanggal','Komentar','OlehUserID']
};
var TX_SHEETS = ['Nilai','AbsensiRekap','TP','TPNilai','RaporLain','Mutasi','USUM','PKNilai'];
var TA_COL = {Nilai:5, AbsensiRekap:4, RaporLain:3, TP:4, TPNilai:4, Mutasi:7, USUM:5, PKNilai:4};

function doGet(e){
  e = e || {parameter:{}};
  var prm = e.parameter || {};
  if(prm.v){
    try{ return verifyPage_(String(prm.v)); }
    catch(ve){ return ContentService.createTextOutput('Verifikasi gagal: '+ve).setMimeType(ContentService.MimeType.TEXT); }
  }
  if(prm.action){
    var r;
    try{
      var pl = {};
      if(prm.payload){ try{ pl = JSON.parse(prm.payload); }catch(pe){ pl = {}; } }
      r = callApi(String(prm.action), pl);
    }catch(err){ r = {success:false, message:String((err&&err.message)||err)}; }
    return ContentService.createTextOutput(JSON.stringify(r)).setMimeType(ContentService.MimeType.JSON);
  }
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('E-Rapor Digital')
    .addMetaTag('viewport','width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
function doPost(e){
  var r;
  try{
    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    r = callApi(String(body.action||''), body.payload||{});
  }catch(err){ r = {success:false, message:String((err&&err.message)||err)}; }
  return ContentService.createTextOutput(JSON.stringify(r)).setMimeType(ContentService.MimeType.JSON);
}

/* ================= ROUTER ================= */
var ROUTES = {
  'ping':apiPing,'installDatabase':apiInstall,'login':apiLogin,'bootstrap':apiBootstrap,
  'dashboard':apiDashboard,'saveConfig':apiSaveConfig,'saveStruktur':apiSaveStruktur,
  'saveUser':apiSaveUser,'deleteUser':apiDeleteUser,'saveKelas':apiSaveKelas,'deleteKelas':apiDeleteKelas,
  'saveMapel':apiSaveMapel,'deleteMapel':apiDeleteMapel,'saveKelasMapel':apiSaveKelasMapel,'deleteKelasMapel':apiDeleteKelasMapel,
  'saveSiswa':apiSaveSiswa,'deleteSiswa':apiDeleteSiswa,'importSiswa':apiImportSiswa,
  'getNilai':apiGetNilai,'getNilaiBundle':apiGetNilaiBundle,'saveNilai':apiSaveNilai,
  'getAbsensi':apiGetAbsensi,'saveAbsensi':apiSaveAbsensi,
  'uploadImage':apiUploadImage,'uploadSiswaPhotos':apiUploadSiswaPhotos,'importUsers':apiImportUsers,'saveTandaTangan':apiSaveTandaTangan,
  'getTP':apiGetTP,'saveTP':apiSaveTP,'getTPNilai':apiGetTPNilai,'saveTPNilai':apiSaveTPNilai,
  'getRaporLain':apiGetRaporLain,'saveRaporLain':apiSaveRaporLain,'saveRaporLainMulti':apiSaveRaporLainMulti,
  'setSlot':apiSetSlot,
  'saveKelompok':apiSaveKelompok,
  'urutMapel':apiUrutMapel,'urutKM':apiUrutKM,
  'getRapor':apiGetRapor,'getClassRapor':apiGetClassRapor,'setRaporStatus':apiSetRaporStatus,'getLegger':apiGetLegger,
  'kenaikan':apiKenaikan,'arsipkan':apiArsipkan,'naikkanTahun':apiNaikkanTahun,'setupAutoArsip':apiSetupAutoArsip,
  'backup':apiBackup,'clearLog':apiClearLog,'getLog':apiGetLog,'dbScan':apiDbScan,'dbRepair':apiDbRepair,
  'gantiPassword':apiGantiPassword,'getMutasi':apiGetMutasi,'mutasiKeluar':apiMutasiKeluar,'mutasiMasuk':apiMutasiMasuk,'deleteMutasi':apiDeleteMutasi,'getTranskrip':apiGetTranskrip,'saveUSUM':apiSaveUSUM,'resetPassword':apiResetPassword,
  'getUpdates':apiGetUpdates,'saveAndGet':apiSaveAndGet,
  'getPKBundle':apiGetPKBundle,'savePKSetting':apiSavePKSetting,'savePKNilai':apiSavePKNilai,'getBuku':apiGetBukuClass,  'getRoster':apiGetRoster,'getKelasHist':apiGetKelasHist,'deleteAll':apiDeleteAll,'getKelasTahun':apiGetKelasTahun,'saveKelasTahun':apiSaveKelasTahun,
  'getAnalytics':apiGetAnalytics,'validasiRapor':apiValidasiRapor,
  'getNotif':apiGetNotif,'notifRead':apiNotifRead,'notifClear':apiNotifClear,'notifCount':apiNotifCount,'notifBlast':apiNotifBlast,'setupNotifTrigger':apiSetupNotifTrigger,
  'getAudit':apiGetAudit,'auditClear':apiAuditClear,
  'backupRun':apiBackupRun,'backupExcel':apiBackupExcel,'backupList':apiBackupList,'backupSheets':apiBackupSheets,'backupRestore':apiBackupRestore,'backupSetup':apiBackupSetup,
  'cekData':apiCekData,'pengumumanKirim':apiPengumumanKirim,
  'getTren':apiGetTren,'getDetailSiswa':apiGetDetailSiswa,'notifPref':apiNotifPref,
  'backupPreview':apiBackupPreview,'lupaPassword':apiLupaPassword,
  'portalSaya':apiPortalSaya,'konfirmasiRapor':apiKonfirmasiRapor,'statusTerima':apiStatusTerima
};

function sanSer_(v){
  if(v instanceof Date) return Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm');
  if(v===null||v===undefined) return v;
  if(Array.isArray(v)){ var a=[]; for(var i=0;i<v.length;i++) a.push(sanSer_(v[i])); return a; }
  if(typeof v==='object'){ var o={}; for(var k in v) o[k]=sanSer_(v[k]); return o; }
  return v;
}
function callApi(action, payload){
  try{
    var fn = ROUTES[String(action||'')];
    if(!fn) return {success:false, message:'Perintah tidak dikenal: '+action};
    var r = fn(payload||{});
    if(!r) r = {success:false, message:'Respons kosong (server).'};
    return sanSer_(r);
  }catch(err){
    try{ Logger.log('ERR ['+action+'] '+(err&&err.stack?err.stack:String(err))); }catch(e2){}
    return {success:false, message:(err&&err.message)?err.message:String(err)};
  }
}

/* ================= HELPER DASAR ================= */
var _ss = null;
function ss_(){
  if(_ss) return _ss;
  _ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  return _ss;
}

var _rc = {};
var _dc = {};
var CACHED_SHEETS={Config:1,Kelas:1,Mapel:1,Siswa:1,Users:1,KelasMapel:1,RaporStruktur:1,ArsipIndex:1,RaporStatus:1,BackupIndex:1};
var _ccOK=null;
function ccOK_(){
  if(_ccOK===null){ try{ _ccOK=!!CacheService.getScriptCache(); }catch(e){ _ccOK=false; } }
  return _ccOK;
}
function cacheGet_(k){ try{ return CacheService.getScriptCache().get(k); }catch(e){ return null; } }
function cachePut_(k,v){ try{ CacheService.getScriptCache().put(k,v,300); }catch(e){} }
function cacheDel_(k){ try{ CacheService.getScriptCache().remove(k); }catch(e){} }
function read_(name){
  if(_rc[name]!==undefined) return _rc[name];
  if(ccOK_()&&CACHED_SHEETS[name]){
    var c=cacheGet_('sh_'+name);
    if(c){ try{ _rc[name]=JSON.parse(c); return _rc[name]; }catch(e){} }
  }
  var sh=ss_().getSheetByName(name);
  var lastRow=sh?sh.getLastRow():0, lastCol=sh?sh.getLastColumn():0;
  var v=(lastRow>0&&lastCol>0)?sh.getRange(1,1,lastRow,lastCol).getValues():[];
  if(ccOK_()&&CACHED_SHEETS[name]){
    try{ var s=JSON.stringify(v); if(s.length<95000) cachePut_('sh_'+name,s); }catch(e){}
  }
  _rc[name]=v;
  return v;
}
function dataVals_(base, ta){
  var key = base+'|'+String(ta||'');
  if(_dc[key] !== undefined) return _dc[key];
  var sh=null;
  if(ta && String(ta)!==taAktif_()) sh=ss_().getSheetByName('Arsip_'+base+'_'+sanTA_(ta));
  if(!sh) sh=ss_().getSheetByName(base);
  var lastRow=sh?sh.getLastRow():0, lastCol=sh?sh.getLastColumn():0;
  var v = (lastRow>0&&lastCol>0) ? sh.getRange(1,1,lastRow,lastCol).getValues() : [];
  _dc[key] = v;
  return v;
}
var _lk=null,_cm=null;
function inv_(name){
  if(['Nilai','RaporStatus','Users','Siswa','Kelas','KelasMapel','Config'].indexOf(name)>=0){
    try{ CacheService.getScriptCache().put('dash_v2_ver',String(new Date().getTime()),21600); }catch(e){}
  }
  if(name==='Siswa' || name==='SiswaTahun'){
    try{ CacheService.getScriptCache().put('roster_v2_ver',String(new Date().getTime()),21600); }catch(e){}
  }
  delete _rc[name];
  Object.keys(_dc).forEach(function(k){ if(k.indexOf(name+'|')===0) delete _dc[k]; });
  if(ccOK_()&&CACHED_SHEETS[name]) cacheDel_('sh_'+name);
  if(ccOK_()) cacheDel_('stamp_'+name);
  _lk=null;_cm=null;
}
function stampOf_(name){
  // Stamp disimpan terpisah dari cache data. inv_() menghapusnya setiap kali
  // sheet berubah melalui aplikasi, sehingga bootstrap tidak perlu meng-hash
  // seluruh isi sheet berulang kali pada setiap permintaan.
  var ck='stamp_'+name, cached=ccOK_()?cacheGet_(ck):null;
  if(cached) return cached;
  var d=read_(name), n=d.length, h=2166136261;
  if(n>1){
    for(var i=1;i<d.length;i++){
      var row=d[i]||[];
      for(var j=0;j<row.length;j++){
        var cell=String(row[j]==null?'':row[j]);
        for(var k=0;k<cell.length;k++){
          h^=cell.charCodeAt(k);
          h=Math.imul(h,16777619);
        }
        h^=31; h=Math.imul(h,16777619);
      }
      h^=30; h=Math.imul(h,16777619);
    }
  }
  var stamp=n+':'+(h>>>0).toString(36);
  if(ccOK_()) cachePut_(ck,stamp);
  return stamp;
}
function allStamps_(){
  var KEYS=['Kelas','Mapel','Siswa','Users','KelasMapel','RaporStruktur','ArsipIndex','RaporStatus','Config'],s={};
  KEYS.forEach(function(k){ s[k]=stampOf_(k); });
  return s;
}
function apiSaveAndGet(p){
  var inner = ROUTES[String(p.save||'')];
  if(!inner) return {success:false, message:'Aksi simpan tidak dikenal: '+p.save};
  var innerPayload = p.payload||{};
  innerPayload.token = p.token;
  var r;
  try{ r = inner(innerPayload); }
  catch(err){ return {success:false, message:(err&&err.message)?err.message:String(err)}; }
  if(!r) r = {success:false, message:'Respons kosong (server).'};
  r.updates = null;
  try{ r.updates = apiGetUpdates({token:p.token, known:p.known||{}}); }catch(e){ r.updates = null; }
  return sanSer_(r);
}
function apiGetUpdates(p){
  var u=auth_(p);
  var KEYS=['Kelas','Mapel','Siswa','Users','KelasMapel','RaporStruktur','ArsipIndex','RaporStatus','Config'];
  var known=p.known||{}, stamp=allStamps_();
  var need=KEYS.filter(function(k){ return known[k]!==stamp[k]; });
  var out={success:true, stamp:stamp};
  if(!need.length) return out;
  var L=lookups_(), kNama={};
  Object.keys(L.kelas).forEach(function(id){ kNama[id]=L.kelas[id].nama; });
  if(need.indexOf('Kelas')>=0){
    var kelas=[];
    Object.keys(L.kelas).forEach(function(id){
      var k=L.kelas[id];
      kelas.push({id:id,nama:k.nama,tingkat:k.tingkat,waliId:k.wali,waliNama:(L.userMap[k.wali]||{}).nama||'-'});
    });
    out.kelas=kelas;
  }
  if(need.indexOf('Mapel')>=0){
    var mp=[];
    Object.keys(L.mapel).forEach(function(id){
      var m=L.mapel[id];
      mp.push({id:id,kode:m.kode,nama:m.nama,kelompok:m.kelompok,kkm:m.kkm,urutan:m.urutan,aktif:m.aktif,capaian:m.capaian||''});
    });
    out.mapel=mp;
  }
  if(need.indexOf('KelasMapel')>=0){
    var km=[];
    L.kelasMapel.forEach(function(k){
      km.push({id:k.id,kelasId:k.kelasId,mapelId:k.mapelId,guruId:k.guruId,kkm:k.kkm,urutan:k.urutan,
        namaKelas:(L.kelas[k.kelasId]||{}).nama||'-',namaMapel:(L.mapel[k.mapelId]||{}).nama||'-',namaGuru:(L.userMap[k.guruId]||{}).nama||'-'});
    });
    out.kelasMapel=km;
  }
  if(need.indexOf('Siswa')>=0){
    var sw=[], allowedClasses={};
    /* [FIX] Wali Kelas yang juga mengampu mapel bisa melihat siswa di kelas yang diajar */
    if(u.role==='Wali Kelas'){
      var w=waliOf_(u.id); if(w) allowedClasses[String(w)]=1;
      L.kelasMapel.forEach(function(k){ if(String(k.guruId)===String(u.id)) allowedClasses[String(k.kelasId)]=1; });
    }
    if(u.role==='Guru') L.kelasMapel.forEach(function(k){
      if(String(k.guruId)===String(u.id)) allowedClasses[String(k.kelasId)]=1;
    });
    Object.keys(L.siswa).forEach(function(id){
      var s=L.siswa[id], include=false;
      if(['Admin','Waka Kurikulum','Kepala Sekolah'].indexOf(u.role)>=0) include=true;
      else if(u.role==='Orang Tua'||u.role==='Siswa') include=String(u.siswaId)===String(id);
      else if(u.role==='Wali Kelas'||u.role==='Guru') include=!!allowedClasses[String(s.kelas)];
      if(!include) return;
      sw.push({id:id,nis:s.nis,nisn:s.nisn,nama:s.nama,kelasId:s.kelas,kelasNama:kNama[s.kelas]||'-',jk:s.jk,status:s.status,alamat:s.alamat,ortuNama:s.ortuNama,ortuHp:s.ortuHp,tahunMasuk:s.tahunMasuk,foto:s.foto});
    });
    out.siswa=sw;
  }
  if(need.indexOf('Users')>=0){
    var ud=read_('Users'), users=[], guruList=[];
    for(var i=1;i<ud.length;i++){
      var it={id:String(ud[i][0]),nama:String(ud[i][1]),email:String(ud[i][2]),role:String(ud[i][4]),siswaId:String(ud[i][5]||''),status:String(ud[i][6]||''),foto:String(ud[i][7]||''),ttd:String(ud[i][8]||'')};
      if(u.role==='Admin') users.push(it);
      if(it.role==='Guru'||it.role==='Wali Kelas') guruList.push({id:it.id,nama:it.nama});
    }
    if(u.role==='Admin') out.users=users;
    out.guruList=guruList;
  }
  if(need.indexOf('RaporStruktur')>=0) out.struktur=parseStruktur_();
  if(need.indexOf('ArsipIndex')>=0){
    var ad=read_('ArsipIndex'), arsip=[];
    for(var j=1;j<ad.length;j++) arsip.push({ta:String(ad[j][1]),tanggal:String(ad[j][2]),oleh:String(ad[j][3])});
    out.arsip=arsip;
  }
  if(need.indexOf('RaporStatus')>=0){
    var rd=read_('RaporStatus'), sr=[];
    for(var m=1;m<rd.length;m++) sr.push({kelasId:String(rd[m][1]),semester:String(rd[m][2]),ta:String(rd[m][3]),status:String(rd[m][4])});
    out.statusRapor=sr;
  }
  if(need.indexOf('Config')>=0) out.config=configMap_();
  try{ out.notifUnread=notifUnread_(u.id); }catch(e){ out.notifUnread=0; }
  /* [v4.1] pengumuman hanya diikutkan bila sheet Notif memang sudah terbaca di eksekusi ini — tanpa biaya baca tambahan */
  try{ if(_rc['Notif']) out.pengumuman=pengumumanLatest_(); }catch(e){}
  return out;
}
function sheet_(name){
  var s = ss_().getSheetByName(name);
  if(!s){
    s = ss_().insertSheet(name);
    var h = HEADERS[name];
    if(h){ s.getRange(1,1,1,h.length).setValues([h]).setFontWeight('bold'); s.setFrozenRows(1); }
    inv_(name);
  }
  return s;
}
function nextId_(name){
  var d = read_(name), m = 0;
  for(var i=1;i<d.length;i++){ var v = parseInt(d[i][0],10); if(!isNaN(v) && v>m) m=v; }
  return m+1;
}
function txt_(v){
  if(typeof v !== 'string') return v;
  if(/^0\d+$/.test(v) || /^\d{4}-\d{2}-\d{2}$/.test(v) || /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(v)) return "'"+v;
  return v;
}
function appendMany_(name, rowsArr){
  if(!rowsArr || !rowsArr.length) return;
  var sh = sheet_(name);
  var cols = HEADERS[name] ? HEADERS[name].length : rowsArr[0].length;
  var data = rowsArr.map(function(r){
    r = (r||[]).slice();
    for(var i=0;i<r.length;i++) r[i] = txt_(r[i]);
    while(r.length < cols) r.push('');
    return r.slice(0, cols);
  });
  sh.getRange(sh.getLastRow()+1, 1, data.length, cols).setValues(data);
  inv_(name);
}
function append_(name, arr){ appendMany_(name, [arr]); }
function rewriteSheet_(name, rows){
  var sh = sheet_(name), cols = HEADERS[name] ? HEADERS[name].length : (rows[0]||[]).length;
  var last = sh.getLastRow();
  if(last > 1) sh.getRange(2, 1, last-1, cols).clearContent();
  if(rows.length){
    if(sh.getMaxRows() < rows.length+1) sh.insertRowsAfter(sh.getMaxRows(), rows.length+1-sh.getMaxRows());
    var data = rows.map(function(r){
      r = (r||[]).slice();
      for(var i=0;i<r.length;i++) r[i] = txt_(r[i]);
      while(r.length < cols) r.push('');
      return r.slice(0, cols);
    });
    sh.getRange(2, 1, data.length, cols).setValues(data);
  }
  inv_(name);
}
function setRange_(name, row, col, vals){
  var v = (vals||[]).slice();
  for(var i=0;i<v.length;i++) v[i] = txt_(v[i]);
  sheet_(name).getRange(row, col, 1, v.length).setValues([v]);
  inv_(name);
}
function writeContiguousPatches_(name, startCol, patches, width){
  var rows=Object.keys(patches||{}).map(Number).sort(function(a,b){return a-b;});
  if(!rows.length) return 0;
  var sh=sheet_(name), start=rows[0], run=[];
  for(var i=0;i<rows.length;i++){
    var ri=rows[i], vals=(patches[ri]||[]).slice();
    for(var j=0;j<vals.length;j++) vals[j]=txt_(vals[j]);
    while(vals.length<width) vals.push('');
    if(!run.length){start=ri;run=[vals];}
    else if(ri===start+run.length) run.push(vals);
    else {sh.getRange(start+1,startCol,run.length,width).setValues(run);start=ri;run=[vals];}
  }
  if(run.length) sh.getRange(start+1,startCol,run.length,width).setValues(run);
  inv_(name);
  return rows.length;
}
function delRow_(name, row){ sheet_(name).deleteRow(row); inv_(name); }
function now_(){ return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm'); }
function log_(u, aksi, detail){ try{ append_('Log',[now_(), u?u.id:'', u?u.nama:'Sistem', u?u.role:'-', aksi, String(detail||'')]); }catch(e){} }
function lock_(fn){
  var l = LockService.getScriptLock();
  var got = false;
  try{ l.waitLock(30000); got = true; }catch(e){ got = false; }
  if(!got) throw new Error('Server sedang sibuk — banyak pengguna menyimpan bersamaan. Tunggu ±10 detik lalu klik Simpan lagi. Data Anda belum tersimpan.');
  try{ return fn(); } finally { try{ l.releaseLock(); }catch(e){} }
}
function cfg_(key){
  var c=configMap_();
  return Object.prototype.hasOwnProperty.call(c,String(key))?c[String(key)]:'';
}
function setCfg_(key, val){
  var d = read_('Config');
  for(var i=1;i<d.length;i++){
    if(String(d[i][0])===String(key)){ setRange_('Config', i+1, 2, [val]); return; }
  }
  append_('Config',[key,val]);
}
function defaultTA_(){ var y=new Date().getFullYear(); return (new Date().getMonth()+1)>=7 ? y+'/'+(y+1) : (y-1)+'/'+y; }
function taAktif_(){ return String(cfg_('TahunAktif')||defaultTA_()); }
function semAktif_(){ return String(cfg_('SemesterAktif')||'Ganjil'); }
function nextTA_(ta){ var p=String(ta).split('/'); return (Number(p[0])+1)+'/'+(Number(p[1])+1); }
function sanTA_(ta){ return String(ta).replace(/\//g,'-'); }
function isTaWritable_(ta){
  ta=String(ta||'');
  if(ta===taAktif_()) return true;
  return !ss_().getSheetByName('Arsip_Nilai_'+sanTA_(ta));
}
function canWriteTa_(u, ta){
  if(String(ta)===taAktif_()) return true;
  return canW_(u,'arsip') && isTaWritable_(ta);
}
function kelasOf_(sid, ta){
  if(!ta||String(ta)===taAktif_()) return '';
  var st=read_('SiswaTahun');
  for(var i=1;i<st.length;i++)
    if(String(st[i][1])===String(sid)&&String(st[i][2])===String(ta)) return String(st[i][3]||'');
  var sw=read_('Siswa'), auto=kelasHistorisAuto_(ta);
  for(i=1;i<sw.length;i++) if(String(sw[i][0])===String(sid)) return auto[String(sw[i][4])]||'';
  return '';
}
function taDiff_(fromTa, toTa){
  var a=parseInt(String(fromTa||'').split('/')[0],10);
  var b=parseInt(String(toTa||'').split('/')[0],10);
  if(isNaN(a)||isNaN(b)) return -1;
  return a-b;
}
function kelasHistorisAuto_(ta){
  var diff=taDiff_(taAktif_(), ta);
  if(diff<=0) return {};
  var k=read_('Kelas'), byT={}, map={}, i;
  for(i=1;i<k.length;i++){ var t=parseInt(k[i][2],10); if(!isNaN(t)&&t>0) byT[t]=String(k[i][0]); }
  for(i=1;i<k.length;i++){
    var t2=parseInt(k[i][2],10);
    if(isNaN(t2)||t2<=0) continue;
    var h=byT[t2-diff];
    if(h) map[String(k[i][0])]=h;
  }
  return map;
}
function rosterLite_(kelasId, ta){
  var rv='0'; try{rv=CacheService.getScriptCache().get('roster_v2_ver')||'0';}catch(e){}
  var cacheKey='roster_v2_'+rv+'_'+String(ta||taAktif_()).replace(/[^0-9A-Za-z_-]/g,'_')+'_'+String(kelasId);
  try{ var cached=CacheService.getScriptCache().get(cacheKey); if(cached) return JSON.parse(cached); }catch(e){}
  var sw=read_('Siswa'), i, out=[];
  if(!ta||String(ta)===taAktif_()){
    for(i=1;i<sw.length;i++)
      if(String(sw[i][4])===String(kelasId)&&String(sw[i][9])==='Aktif')
        out.push({id:String(sw[i][0]),nis:String(sw[i][1]||''),nama:String(sw[i][3]||'')});
    out.sort(function(a,b){return String(a.nama).localeCompare(String(b.nama));});
    try{ CacheService.getScriptCache().put(cacheKey,JSON.stringify(out),60); }catch(e){}
    return out;
  }
  var auto=kelasHistorisAuto_(ta), curByHist={};
  Object.keys(auto).forEach(function(c){ if(String(auto[c])===String(kelasId)) curByHist[c]=1; });
  for(i=1;i<sw.length;i++){
    var sid=String(sw[i][0]);
    if(String(sw[i][9])!=='Aktif') continue;
    var eff=kelasOf_(sid,ta);
    if(!eff && curByHist[String(sw[i][4])]) eff=String(sw[i][4]);
    if(String(eff)===String(kelasId))
      out.push({id:sid,nis:String(sw[i][1]||''),nama:String(sw[i][3]||'')});
  }
  out.sort(function(a,b){return String(a.nama).localeCompare(String(b.nama));});
  try{ CacheService.getScriptCache().put(cacheKey,JSON.stringify(out),60); }catch(e){}
  return out;
}
function rosterOf_(L, kelasId, ta){
  var out=[];
  if(!ta||String(ta)===taAktif_()){
    Object.keys(L.siswa).forEach(function(id){
      if(String(L.siswa[id].kelas)===String(kelasId)&&L.siswa[id].status==='Aktif')
        out.push({id:id,nis:L.siswa[id].nis,nama:L.siswa[id].nama});
    });
    out.sort(function(a,b){return String(a.nama).localeCompare(String(b.nama));});
    return out;
  }
  var auto=kelasHistorisAuto_(ta), curByHist={};
  Object.keys(auto).forEach(function(c){ if(String(auto[c])===String(kelasId)) curByHist[c]=1; });
  var st=read_('SiswaTahun'), exp={};
  for(var i=1;i<st.length;i++) if(String(st[i][2])===String(ta)) exp[String(st[i][1])]=String(st[i][3]||'');
  Object.keys(L.siswa).forEach(function(id){
    var s=L.siswa[id];
    if(s.status!=='Aktif') return;
    var eff=exp[id]||(curByHist[String(s.kelas)]?String(s.kelas):'');
    if(String(eff)===String(kelasId)) out.push({id:id,nis:s.nis,nama:s.nama});
  });
  out.sort(function(a,b){return String(a.nama).localeCompare(String(b.nama));});
  return out;
}
function configMap_(){
  if(_cm)return _cm;
  var cd=read_('Config'),out={};
  for(var i=1;i<cd.length;i++)out[String(cd[i][0])]=cd[i][1];
  _cm=out;return out;
}
function parseStruktur_(){
  var sd=read_('RaporStruktur'), out=[];
  for(var i=1;i<sd.length;i++){
    var opsi=[];
    try{ opsi=JSON.parse(sd[i][5]||'[]'); }catch(e){ opsi=[]; }
    if(!opsi||typeof opsi.push!=='function') opsi=[];
    out.push({key:String(sd[i][0]), label:String(sd[i][1]||''), tipe:String(sd[i][2]||'bawaan'),
      urutan:Number(sd[i][3])||0, aktif:!(sd[i][4]===false||String(sd[i][4]).toUpperCase()==='FALSE'), opsi:opsi});
  }
  out.sort(function(a,b){ return a.urutan-b.urutan; });
  return out;
}
function tpListOf_(kelasId,mapelId,sem,ta){
  var d=dataVals_('TP', ta), out=[];
  for(var i=1;i<d.length;i++){
    var r=d[i];
    if(String(r[1])===String(kelasId)&&String(r[2])===String(mapelId)&&String(r[3])===String(sem)&&String(r[4])===String(ta))
      out.push({id:String(r[0]), urutan:Number(r[5])||0, teks:String(r[6]||'')});
  }
  out.sort(function(a,b){return a.urutan-b.urutan||String(a.id).localeCompare(String(b.id));});
  return out;
}
function ampuCekFast_(u,kelasId,mapelId){
  /* [FIX] Guru & Wali Kelas yang mengampu mapel harus melalui cek penugasan.
     Peran lain (Admin, Waka, Kepala) bebas akses.
     Wali Kelas bebas akses SEMUA mapel di kelas perwaliannya. */
  if(u.role!=='Guru'&&u.role!=='Wali Kelas') return true;
  if(u.role==='Wali Kelas' && String(waliOf_(u.id))===String(kelasId)) return true;
  var km=read_('KelasMapel');
  for(var i=1;i<km.length;i++)
    if(String(km[i][1])===String(kelasId)&&String(km[i][2])===String(mapelId)&&String(km[i][3])===String(u.id)) return true;
  return false;
}
function kkmFast_(kelasId,mapelId){
  var km=read_('KelasMapel');
  for(var i=1;i<km.length;i++)
    if(String(km[i][1])===String(kelasId)&&String(km[i][2])===String(mapelId)){
      if(km[i][4]!==''&&km[i][4]!=null) return Number(km[i][4])||0;
      break;
    }
  var ml=read_('Mapel');
  for(var j=1;j<ml.length;j++) if(String(ml[j][0])===String(mapelId)) return Number(ml[j][4])||0;
  return 0;
}
function apiGetNilaiBundle(p){
  var u=auth_(p);
  var ta=String(p.ta||taAktif_()), sem=String(p.semester||semAktif_());
  if(!canViewClass_(u,p.kelasId,ta)) return {success:false,message:'Anda tidak memiliki akses ke nilai kelas ini.'};
  if(!ampuCekFast_(u,p.kelasId,p.mapelId)) return {success:false,message:'Anda tidak mengampu mapel ini.'};
  var out=[],d=dataVals_('Nilai',ta);
  for(var i=1;i<d.length;i++){
    var r=d[i];
    if(String(r[3])!==String(p.kelasId)||String(r[2])!==String(p.mapelId)||String(r[4])!==sem||String(r[5])!==ta) continue;
    out.push({siswaId:String(r[1]),harian:r[6],pts:r[7],pas:r[8],akhir:r[9],predikat:String(r[10]||''),deskripsi:String(r[11]||'')});
  }
  var TPS=tpListOf_(p.kelasId,p.mapelId,sem,ta),tps={};
  TPS.forEach(function(t){ tps[t.id]=1; });
  var tpn={},tn=dataVals_('TPNilai',ta);
  for(i=1;i<tn.length;i++){
    var q=tn[i];
    if(String(q[3])!==sem||String(q[4])!==ta||!tps[String(q[2])]) continue;
    (tpn[String(q[1])]=tpn[String(q[1])]||{})[String(q[2])]=String(q[5]||'');
  }
  return {success:true,ta:ta,sem:sem,writable:canWriteTa_(u,ta),kkm:kkmFast_(p.kelasId,p.mapelId),nilai:out,tp:TPS,tpNilai:tpn,roster:rosterLite_(String(p.kelasId),ta)};
}
/* ================= KEAMANAN ================= */
function hashPwd_(p){
  var b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, (p||'')+'::'+APP_SECRET, Utilities.Charset.UTF_8);
  var out = '';
  for(var i=0;i<b.length;i++){ var v=(b[i]+256)%256; out += (v<16?'0':'')+v.toString(16); }
  return out;
}
function makeToken_(u){
  var ts = Date.now();
  var body = Utilities.base64EncodeWebSafe(JSON.stringify({i:String(u.id), t:ts}));
  var sig = Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(u.id)+'|'+ts+'|'+APP_SECRET, Utilities.Charset.UTF_8));
  return body+'.'+sig;
}
function userById_(id){
  var d = read_('Users');
  for(var i=1;i<d.length;i++){
    if(String(d[i][0])===String(id))
      return {id:String(d[i][0]), nama:String(d[i][1]), email:String(d[i][2]), role:String(d[i][4]), siswaId:String(d[i][5]||''), status:String(d[i][6]||''), ttd:String(d[i][8]||'')};
  }
  return null;
}
function tokenUser_(token){
  if(!token) return null;
  var parts = String(token).split('.');
  if(parts.length !== 2) return null;
  var obj;
  try{ obj = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(parts[0])).getDataAsString()); }catch(e){ return null; }
  if(!obj || !obj.i || !obj.t) return null;
  if(Date.now() - obj.t > 30*24*3600*1000) return null;
  var sig = Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(obj.i)+'|'+obj.t+'|'+APP_SECRET, Utilities.Charset.UTF_8));
  if(sig !== parts[1]) return null;
  var u = userById_(obj.i);
  if(!u || u.status !== 'Aktif') return null;
  return u;
}
function auth_(p){
  var u = tokenUser_(p && p.token);
  if(!u) throw new Error('Sesi berakhir. Silakan login ulang.');
  return u;
}
function waliOf_(userId){
  var k = read_('Kelas');
  for(var i=1;i<k.length;i++) if(String(k[i][3])===String(userId)) return String(k[i][0]);
  return '';
}
var PERM = {
  users:['Admin'], config:['Admin'], struktur:['Admin','Waka Kurikulum'],
  pk:['Admin'],
  master:['Admin','Waka Kurikulum'], siswaW:['Admin','Waka Kurikulum'],
  absensiW:['Admin','Wali Kelas'], raporW:['Admin','Wali Kelas'], nilaiW:['Admin','Guru','Waka Kurikulum','Wali Kelas'],
  kenaikan:['Admin','Waka Kurikulum'],
  arsip:['Admin','Waka Kurikulum'], validate:['Admin','Kepala Sekolah'], backup:['Admin'],
  portal:['Orang Tua','Siswa']
};
/* [v4] Hak akses rinci: PERM bawaan dapat ditimpa lewat Config.PermOverride (JSON) */
var ROLES_ALL=['Admin','Kepala Sekolah','Waka Kurikulum','Wali Kelas','Guru','Orang Tua','Siswa'];
function permMap_(){
  var out={}, k;
  for(k in PERM) out[k]=PERM[k].slice();
  var raw=String(cfg_('PermOverride')||'');
  if(raw){
    try{
      var o=JSON.parse(raw);
      if(o&&typeof o==='object'){
        for(k in o){
          if(!PERM.hasOwnProperty(k)||!Array.isArray(o[k])) continue;
          var arr=[];
          o[k].forEach(function(r){ r=String(r||'').trim(); if(ROLES_ALL.indexOf(r)>=0&&arr.indexOf(r)<0) arr.push(r); });
          out[k]=arr;
        }
      }
    }catch(e){}
  }
  return out;
}
function canW_(u, perm){ var M=permMap_(); return M[perm] ? M[perm].indexOf(u.role)>=0 : false; }
function canViewClass_(u, kelasId, ta, L){
  kelasId=String(kelasId||'');
  if(!kelasId) return false;
  if(['Admin','Waka Kurikulum','Kepala Sekolah'].indexOf(u.role)>=0) return true;
  if(u.role==='Wali Kelas'){
    /* [FIX] Wali Kelas yang juga mengampu mapel bisa akses kelas tempat mengajar,
       bukan hanya kelas perwalian. */
    if(String(waliOf_(u.id))===kelasId) return true;
    L=L||lookups_();
    for(var i=0;i<L.kelasMapel.length;i++){
      var km=L.kelasMapel[i];
      if(String(km.kelasId)===kelasId && String(km.guruId)===String(u.id)) return true;
    }
    return false;
  }
  if(u.role==='Guru'){
    L=L||lookups_();
    for(var i=0;i<L.kelasMapel.length;i++){
      var km=L.kelasMapel[i];
      if(String(km.kelasId)===kelasId && String(km.guruId)===String(u.id)) return true;
    }
  }
  return false;
}
function canViewStudent_(u, siswaId, ta, L){
  siswaId=String(siswaId||'');
  L=L||lookups_();
  var sw=L.siswa[siswaId];
  if(!sw) return false;
  if(['Admin','Waka Kurikulum','Kepala Sekolah'].indexOf(u.role)>=0) return true;
  if(u.role==='Orang Tua'||u.role==='Siswa') return String(u.siswaId)===siswaId;
  var kelasId=kelasOf_(siswaId,ta)||String(sw.kelas||'');
  return canViewClass_(u,kelasId,ta,L);
}
function need_(u, perm){ if(!canW_(u, perm)) throw new Error('Anda tidak memiliki hak akses untuk aksi ini.'); }
function predikat_(na){
  var A=Number(cfg_('PredikatA'))||90, B=Number(cfg_('PredikatB'))||80, C=Number(cfg_('PredikatC'))||70;
  return na>=A?'A':na>=B?'B':na>=C?'C':'D';
}
function kkmFor_(L, kelasId, mapelId){
  for(var i=0;i<L.kelasMapel.length;i++){
    var k = L.kelasMapel[i];
    if(String(k.kelasId)===String(kelasId) && String(k.mapelId)===String(mapelId)){
      if(k.kkm!=='' && k.kkm!==null && k.kkm!==undefined) return Number(k.kkm)||0;
      break;
    }
  }
  var m = L.mapel[String(mapelId)];
  return m ? (Number(m.kkm)||0) : 0;
}
/* ================= TTD, DESKRIPSI OTOMATIS, TITIMANGSA ================= */
function ensureTTDCol_(){
  var sh = sheet_('Users'), last = sh.getLastColumn();
  if(last < 9){
    sh.getRange(1, last+1, 1, 9-last).setValues([HEADERS.Users.slice(last)]).setFontWeight('bold');
  } else if(String(sh.getRange(1,9).getValue()||'') !== 'TandaTanganID'){
    sh.getRange(1,9).setValue('TandaTanganID').setFontWeight('bold');
  }
  inv_('Users');
  return 9;
}
function ttdFolder_(){
  var it = DriveApp.getFoldersByName('E-Rapor Tanda Tangan');
  return it.hasNext() ? it.next() : DriveApp.createFolder('E-Rapor Tanda Tangan');
}
function ensureMapelCol_(){
  var sh = sheet_('Mapel'), last = sh.getLastColumn();
  if(last < 8) sh.getRange(1, last+1, 1, 8-last).setValues([HEADERS.Mapel.slice(last)]).setFontWeight('bold');
  inv_('Mapel');
  return 8;
}
function deskripsiAuto_(pr, cp){
  cp = String(cp||'').trim();
  if(cp){
    var pre = cfg_('Capaian'+String(pr||''));
    if(!pre) pre = ({A:'Sangat Baik dalam',B:'Baik dalam',C:'Cukup Baik dalam',D:'Perlu bimbingan dalam'})[pr]||'';
    return (pre+' '+cp).replace(/\s+/g,' ').trim();
  }
  var v = cfg_('Deskripsi'+String(pr||''));
  if(v) return String(v);
  return ({A:'Sangat baik, pertahankan.',B:'Baik, terus tingkatkan.',C:'Cukup, perlu peningkatan.',D:'Perlu bimbingan lebih lanjut.'})[pr]||'';
}
function deskripsiTP_(tpl, scores, pr, kkm){
  var ambil=[], bimbing=[];
  tpl.forEach(function(t){
    var raw=scores[t.id];
    if(raw===''||raw==null) return;
    var n=Number(String(raw).replace(',','.'));
    if(isNaN(n)) return;
    if(n>=(kkm||70)) ambil.push(t.teks); else bimbing.push(t.teks);
  });
  var parts=[];
  if(ambil.length){
    var pre=cfg_('Capaian'+String(pr))||({A:'Sangat Baik dalam',B:'Baik dalam',C:'Cukup Baik dalam',D:'Perlu bimbingan dalam'})[pr]||'';
    parts.push((pre+' '+ambil.join(', ')).replace(/\s+/g,' ').trim());
  }
  if(bimbing.length){
    var preD=cfg_('CapaianD')||'Perlu bimbingan dalam';
    parts.push((preD+' '+bimbing.join(', ')).replace(/\s+/g,' ').trim());
  }
  var s=parts.join('; ');
  if(!s){
    var v=cfg_('Deskripsi'+String(pr));
    return v?String(v):({A:'Sangat baik, pertahankan.',B:'Baik, terus tingkatkan.',C:'Cukup, perlu peningkatan.',D:'Perlu bimbingan lebih lanjut.'})[pr]||'';
  }
  return s.length>500?s.slice(0,497)+'…':s;
}
function deskripsiFromTP_(tpl, stMap){
  var g={A:[],B:[],C:[],D:[]};
  tpl.forEach(function(t){ var s=stMap[t.id]; if(s&&g[s]) g[s].push(t.teks); });
  var parts=[];
  ['A','B','C','D'].forEach(function(L){
    if(g[L].length){
      var pre=cfg_('Capaian'+L)||({A:'Sangat Baik dalam',B:'Baik dalam',C:'Cukup Baik dalam',D:'Perlu bimbingan dalam'})[L];
      parts.push(pre+' '+g[L].join(', '));
    }
  });
  var s=parts.join('; ');
  return s.length>500?s.slice(0,497)+'…':s;
}
function fmtTanggal_(v){
  var s = String(v||'').trim(); if(!s) return '';
  var m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if(m){
    var BLN=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
    return Number(m[3])+' '+BLN[Number(m[2])-1]+' '+m[1];
  }
  return s;
}
function kepsekInfo_(){
  var kpNama = String(cfg_('KepalaSekolah')||'');
  var kpNip = String(cfg_('NIPKepalaSekolah')||'');
  var uid = String(cfg_('KepalaSekolahUserID')||'');
  var ud = read_('Users'), i, ttd='', uNama='';
  if(uid){
    for(i=1;i<ud.length;i++) if(String(ud[i][0])===uid){ uNama=String(ud[i][1]||''); ttd=String(ud[i][8]||''); break; }
  }
  if(!ttd){
    for(i=1;i<ud.length;i++) if(String(ud[i][4])==='Kepala Sekolah' && String(ud[i][6])==='Aktif'){
      if(!uNama) uNama=String(ud[i][1]||'');
      ttd=String(ud[i][8]||''); break;
    }
  }
  return {nama:(kpNama||uNama), nip:kpNip, ttd:ttd};
}
function apiSaveTandaTangan(p){
  var u = auth_(p);
  var target = String(p.userId||u.id);
  if(u.role!=='Admin' && String(u.id)!==target) return {success:false, message:'Anda hanya boleh mengunggah tanda tangan sendiri.'};
  if(!p.data) return {success:false, message:'Data gambar kosong.'};
  try{
    var ext = String(p.mime||'image/png').indexOf('jpeg')>=0 ? 'jpg' : 'png';
    var blob = Utilities.newBlob(Utilities.base64Decode(String(p.data)), String(p.mime||'image/png'), 'ttd_'+target+'_'+Date.now()+'.'+ext);
    var file = ttdFolder_().createFile(blob);
    try{ file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); }catch(e){}
    var fid = file.getId(), col = ensureTTDCol_();
    return lock_(function(){
      var d = read_('Users');
      for(var i=1;i<d.length;i++) if(String(d[i][0])===target){
        var old = String(d[i][8]||'');
        if(old){ try{ DriveApp.getFileById(old).setTrashed(true); }catch(e){} }
        setRange_('Users', i+1, col, [fid]);
        log_(u,'Unggah Tanda Tangan', target);
        return {success:true, fileId:fid, message:'Tanda tangan tersimpan.'};
      }
      return {success:false, message:'Pengguna tidak ditemukan.'};
    });
  }catch(e){ return {success:false, message:(e&&e.message)?e.message:String(e)}; }
}
function ampuCek_(u, kelasId, mapelId){
  /* [FIX] Guru & Wali Kelas yang mengampu mapel harus melalui cek penugasan.
     Wali Kelas bebas akses SEMUA mapel di kelas perwaliannya. */
  if(u.role!=='Guru'&&u.role!=='Wali Kelas') return true;
  if(u.role==='Wali Kelas' && String(waliOf_(u.id))===String(kelasId)) return true;
  var ok=false;
  lookups_().kelasMapel.forEach(function(k){
    if(String(k.kelasId)===String(kelasId)&&String(k.mapelId)===String(mapelId)&&String(k.guruId)===String(u.id)) ok=true;
  });
  return ok;
}
function apiGetTP(p){
  var u=auth_(p);
  var ta=String(p.ta||taAktif_()), sem=String(p.semester||semAktif_());
  if(!canViewClass_(u,p.kelasId,ta)) return {success:false,message:'Anda tidak memiliki akses ke tujuan pembelajaran kelas ini.'};
  if(!ampuCek_(u,p.kelasId,p.mapelId)) return {success:false, message:'Anda tidak mengampu mapel ini.'};
  return {success:true, items:tpListOf_(p.kelasId,p.mapelId,sem,ta)};
}
function apiSaveTP(p){
  var u=auth_(p); need_(u,'nilaiW');
  var ta=String(p.ta||taAktif_());
  if(!canWriteTa_(u,ta)) return {success:false, message:'Tahun ajaran terarsip hanya dapat dibaca. Input historis hanya untuk Admin/Waka Kurikulum pada tahun yang belum diarsip.'};
  if(!ampuCek_(u,p.kelasId,p.mapelId)) return {success:false, message:'Anda tidak mengampu mapel ini.'};
  return lock_(function(){
    var delSet={};
    (p.delIds||[]).forEach(function(x){delSet[String(x)]=1;});
    var d=read_('TP'), cnt=0, i;
    for(i=1;i<d.length;i++)
      if(String(d[i][1])===String(p.kelasId)&&String(d[i][2])===String(p.mapelId)&&String(d[i][3])===String(p.semester)&&String(d[i][4])===String(ta)&&!delSet[String(d[i][0])]) cnt++;
    (p.items||[]).forEach(function(it){
      var teks=String(it.teks||'').trim().slice(0,125);
      if(!teks) return;
      var found=false;
      if(it.id){ for(i=1;i<d.length;i++) if(String(d[i][0])===String(it.id)){found=true;break;} }
      if(!found) cnt++;
    });
    if(cnt>5) return {success:false, message:'Maksimal 5 Tujuan Pembelajaran per mata pelajaran. Hapus dahulu bila ingin menambah.'};
    (p.items||[]).forEach(function(it){
      var teks=String(it.teks||'').trim().slice(0,125);
      if(!teks) return;
      var dd=read_('TP'), found=false;
      if(it.id){
        for(var i=1;i<dd.length;i++) if(String(dd[i][0])===String(it.id)){
          setRange_('TP', i+1, 6, [Number(it.urutan)||0, teks, u.id]); found=true; break;
        }
      }
      if(!found) append_('TP',[nextId_('TP'), String(p.kelasId), String(p.mapelId), String(p.semester), String(ta), Number(it.urutan)||0, teks, u.id]);
    });
    var del=p.delIds||[];
    if(del.length){
      var d2=read_('TP');
      for(i=d2.length-1;i>=1;i--) if(delSet[String(d2[i][0])]) delRow_('TP', i+1);
      var tn=read_('TPNilai');
      for(i=tn.length-1;i>=1;i--) if(delSet[String(tn[i][2])]) delRow_('TPNilai', i+1);
    }
    log_(u,'Simpan TP', p.kelasId+'/'+p.mapelId+' '+p.semester);
    return {success:true, message:'Tujuan Pembelajaran tersimpan (maks 5).'};
  });
}
function apiGetTPNilai(p){
  var u=auth_(p);
  var ta=String(p.ta||taAktif_()), sem=String(p.semester||semAktif_());
  if(!canViewClass_(u,p.kelasId,ta)) return {success:false,message:'Anda tidak memiliki akses ke nilai tujuan pembelajaran kelas ini.'};
  if(!ampuCek_(u,p.kelasId,p.mapelId)) return {success:false, message:'Anda tidak mengampu mapel ini.'};
  var tps={};
  tpListOf_(p.kelasId,p.mapelId,sem,ta).forEach(function(t){ tps[t.id]=1; });
  var out={}, tn=dataVals_('TPNilai', ta), i;
  for(i=1;i<tn.length;i++){
    var r=tn[i];
    if(String(r[3])!==sem||String(r[4])!==ta||!tps[String(r[2])]) continue;
    (out[String(r[1])]=out[String(r[1])]||{})[String(r[2])]=String(r[5]||'');
  }
  return {success:true, items:out};
}
function apiSaveTPNilai(p){
  var u=auth_(p); need_(u,'nilaiW');
  var ta=String(p.ta||taAktif_()), sem=String(p.semester||semAktif_());
  if(ta!==taAktif_()) return {success:false, message:'Tahun ajaran terarsip hanya dapat dibaca.'};
  if(!ampuCek_(u,p.kelasId,p.mapelId)) return {success:false, message:'Anda tidak mengampu mapel ini.'};
  return lock_(function(){
    var d=read_('TPNilai'), nid=nextId_('TPNilai'), now=now_(), add=0, up=0, clr=0, i;
    var idx={};
    for(i=1;i<d.length;i++) idx[String(d[i][1])+'|'+String(d[i][2])+'|'+sem+'|'+ta]=i;
    var del={}, patch={}, newRows=[], seen={};
    var auditTP=[], tpLbl={};
    tpListOf_(p.kelasId,p.mapelId,sem,ta).forEach(function(t,ti){ tpLbl[t.id]='TP'+(ti+1); });
    var L0=lookups_(), mpNama=(L0.mapel[String(p.mapelId)]||{}).nama||'-', klNama=(L0.kelas[String(p.kelasId)]||{}).nama||'-';
    (p.items||[]).forEach(function(it){
      var dedupeKey=String(it.siswaId)+'|'+String(it.tpId); if(seen[dedupeKey]) return; seen[dedupeKey]=1;
      var raw=String(it.status==null?'':it.status).trim().replace(',','.');
      var num=parseFloat(raw);
      var st=(isNaN(num)||num<0||num>100)?'':String(Math.round(num*100)/100);
      var key=String(it.siswaId)+'|'+String(it.tpId)+'|'+sem+'|'+ta;
      var row=idx.hasOwnProperty(key)?idx[key]:-1;
      if(st===''){ if(row>0){ del[row]=1; clr++;
          var swD=L0.siswa[String(it.siswaId)];
          auditTP.push({sw:swD,lbl:tpLbl[String(it.tpId)]||String(it.tpId),seb:String(d[row][5]||''),ses:''});
        } return; }
      if(row>0){ if(String(d[row][5]||'')!==st){ var swU=L0.siswa[String(it.siswaId)]; auditTP.push({sw:swU,lbl:tpLbl[String(it.tpId)]||String(it.tpId),seb:String(d[row][5]||''),ses:st}); } patch[row]=[st,u.id,now]; up++; }
      else { newRows.push([nid++, String(it.siswaId), String(it.tpId), sem, ta, st, u.id, now]); add++; }
    });
    var total=Object.keys(del).length+Object.keys(patch).length;
    if(Object.keys(del).length && total>10){
      var out=[];
      for(i=1;i<d.length;i++){if(del[i])continue;var pv=patch[i];out.push(pv?[d[i][0],d[i][1],d[i][2],d[i][3],d[i][4],pv[0],pv[1],pv[2]]:d[i]);}
      rewriteSheet_('TPNilai',out);
    } else {
      if(Object.keys(patch).length) writeContiguousPatches_('TPNilai',6,patch,3);
      if(Object.keys(del).length) Object.keys(del).map(Number).sort(function(a,b){return b-a;}).forEach(function(ri){delRow_('TPNilai',ri+1);});
    }
    if(newRows.length) appendMany_('TPNilai', newRows);
    log_(u,'Simpan Nilai TP', p.kelasId+'/'+p.mapelId+' '+sem+' baru:'+add+' upd:'+up+' hapus:'+clr);
    /* [v4] Audit perubahan nilai TP (sebelum → sesudah) */
    if(auditTP.length){
      var aid=nextId_('Audit'), aNow=now_(), aB=[];
      auditTP.slice(0,300).forEach(function(a){
        var tgt=(a.sw?(a.sw.nis+' · '+a.sw.nama):'?')+' — '+mpNama+' '+a.lbl+' ('+klNama+' '+sem+')';
        aB.push([aid++, aNow, u.id, u.nama, u.role, 'Nilai TP', (a.seb===''?'Set':'Ubah')+' TP', tgt, a.seb===''?'':('Nilai='+a.seb), a.ses===''?'(dihapus)':('Nilai='+a.ses), 'Kelas '+String(p.kelasId)+' · Mapel '+String(p.mapelId)]);
      });
      if(aB.length) appendMany_('Audit', aB);
    }
    return {success:true, message:'Nilai TP tersimpan ('+add+' baru, '+up+' diperbarui).'};
  });
}
function copyTPtoYear_(fromTa, toTa, u){
  var src=read_('TP'), have={}, nid=nextId_('TP'), rows=[];
  for(var i=1;i<src.length;i++)
    if(String(src[i][4])===String(toTa)) have[String(src[i][1])+'|'+String(src[i][2])+'|'+String(src[i][3])+'|'+String(src[i][6])]=1;
  for(i=1;i<src.length;i++){
    if(String(src[i][4])!==String(fromTa)) continue;
    var key=String(src[i][1])+'|'+String(src[i][2])+'|'+String(src[i][3])+'|'+String(src[i][6]);
    if(have[key]) continue;
    rows.push([nid++, String(src[i][1]), String(src[i][2]), String(src[i][3]), String(toTa), Number(src[i][5])||0, String(src[i][6]||''), u?u.id:'']);
    have[key]=1;
  }
  if(rows.length) appendMany_('TP', rows);
  return rows.length;
}
/* ================= PROGRAM KHAS PESANTREN (PERMANEN — aspek terkunci di kode) ================= */
var PK_OPSI=['Belum Sesuai','Sesuai','Melebihi'];
var PK_PROGRAMS=[
 {kode:'DS', nama:'Daurah Santri', aspek:[
   {id:'DS1',teks:'Penguatan aqidah Islamiyyah sesuai al-Qur\u2019an dan Sunnah'},
   {id:'DS2',teks:'Shalat wajib dan sunnah berjamaah di masjid tepat waktu, termasuk shalat tahajud'},
   {id:'DS3',teks:'Kesungguhan dan keikhlasan menuntut ilmu'},
   {id:'DS4',teks:'Hafalan al-Qur\u2019an tartil dan penambahannya'},
   {id:'DS5',teks:'Kemampuan menjadi imam dan muadzin'},
   {id:'DS6',teks:'Shaum sunnah Senin-Kamis dan pembiasaan kebersihan masjid'}
 ]},
 {kode:'DR', nama:'Daurah Ramadhan', aspek:[
   {id:'DR1',teks:'Sahur, buka, dan shalat tarawih di masjid'},
   {id:'DR2',teks:'Pengajian masjid dan peran sebagai da\u2019i/guru ngaji/pembawa acara'},
   {id:'DR3',teks:'Muraja\u2019ah dan jiyadah al-Qur\u2019an'},
   {id:'DR4',teks:'Shalat sunnah dhuha, rawatib, tahiyatul masjid, dan syukrul wudlu'},
   {id:'DR5',teks:'Peran muadzin dan imam/badal imam'},
   {id:'DR6',teks:'Kebersihan masjid dan ketaatan koordinasi Qayyimul Masjid'}
 ]},
 {kode:'PML', nama:'Pembiasaan Membersihkan Kelas', aspek:[
   {id:'PML1',teks:'Membersihkan ruang kelas dan selasar kelas'},
   {id:'PML2',teks:'Membersihkan tangga, toilet, dan laboratorium'},
   {id:'PML3',teks:'Membersihkan perpustakaan dan ruang administrasi sekolah'},
   {id:'PML4',teks:'Membersihkan masjid dan tempat wudlu'}
 ]},
 {kode:'MQM', nama:'Magang Qoyyimul Masjid', aspek:[
   {id:'MQM1',teks:'Tugas muadzin dan kebersihan masjid'},
   {id:'MQM2',teks:'Shalat wajib berjamaah di masjid'},
   {id:'MQM3',teks:'Shalat sunnah rawatib, syukrul wudlu, dan tahiyatul masjid'},
   {id:'MQM4',teks:'Kegiatan dan rapat qoyyimul masjid'}
 ]},
 {kode:'PSBB', nama:'Pengelolaan Sampah dan Barang Bekas', aspek:[
   {id:'PSBB1',teks:'Pemahaman jenis, pengelompokan, dan dampak sampah'},
   {id:'PSBB2',teks:'Pengumpulan sampah dan barang bekas untuk diolah'},
   {id:'PSBB3',teks:'Pengolahan sampah (reduce, reuse, recycle) menjadi bernilai'},
   {id:'PSBB4',teks:'Pengolahan barang bekas menjadi bernilai'},
   {id:'PSBB5',teks:'Tindak lanjut hasil olah: dijual, digunakan, atau dihibahkan'}
 ]},
 {kode:'PLKJ', nama:'Program Latihan Khidmat Jam\u2019iyyah (PLKJ)', aspek:[
   {id:'PLKJ1',teks:'Kehadiran dan partisipasi selama PLKJ'},
   {id:'PLKJ2',teks:'Kesesuaian pelaksanaan dengan rencana kegiatan'},
   {id:'PLKJ3',teks:'Laporan kegiatan individu dan kelompok'},
   {id:'PLKJ4',teks:'Apresiasi pembimbing, mitra jamiyyah, dan masyarakat setempat'},
   {id:'PLKJ5',teks:'Perubahan sikap dan keterampilan santri'},
   {id:'PLKJ6',teks:'Keberlanjutan hubungan jamiyyah dan rekomendasi pengembangan'}
 ]}
];
function pkAspekOf_(kode){
  for(var i=0;i<PK_PROGRAMS.length;i++) if(PK_PROGRAMS[i].kode===kode) return PK_PROGRAMS[i].aspek;
  return [];
}
/* Agregasi: rata-rata skor aspek -> target + deskripsi otomatis */
var PK_SCORE={'Belum Sesuai':1,'Sesuai':2,'Melebihi':3};
var PK_LABEL_BY_SCORE={1:'Belum Sesuai',2:'Sesuai',3:'Melebihi'};
function pkSummary_(aspek, nilaiMap){
  var cnt={1:0,2:0,3:0}, n=0, sum=0;
  aspek.forEach(function(a){
    var v2=String((nilaiMap||{})[a.id]||'');
    if(v2 && PK_SCORE[v2]!==undefined){ cnt[PK_SCORE[v2]]++; sum+=PK_SCORE[v2]; n++; }
  });
  if(!n) return {target:'', deskripsi:''};
  var avg=sum/n;
  var target= avg<1.5?'Belum Sesuai':(avg<2.5?'Sesuai':'Melebihi');
  var pre={3:cfg_('PKDesc_M')||'Melebihi target dalam',2:cfg_('PKDesc_S')||'Sesuai target dalam',1:cfg_('PKDesc_B')||'Perlu bimbingan dalam'};
  var parts=[];
  [3,2,1].forEach(function(s){
    var names=aspek.filter(function(a){
      var v2=String(nilaiMap[a.id]||'');
      return v2!=='' && String(nilaiMap[a.id])===PK_LABEL_BY_SCORE[s];
    }).map(function(a){return a.teks;});
    if(names.length) parts.push(pre[s]+' '+names.join(', '));
  });
  var desc=parts.join('; ');
  return {target:target, deskripsi:desc.length>400?desc.slice(0,397)+'…':desc};
}
var PK_SET_KEY='PKSetting_';
var PK_DEFAULT_SETTING={
  DR:{tingkat:'',semester:'Genap',ta:''},
  PLKJ:{tingkat:'12',semester:'',ta:''}
};
function pkSettingGet_(kode){
  var raw=String(cfg_(PK_SET_KEY+kode)||'');
  if(raw){
    try{
      var o=JSON.parse(raw);
      if(o&&typeof o==='object')
        return {tingkat:String(o.tingkat||''),semester:String(o.semester||''),ta:String(o.ta||'')};
    }catch(e){}
  }
  var d=PK_DEFAULT_SETTING[kode]||{};
  return {tingkat:String(d.tingkat||''),semester:String(d.semester||''),ta:String(d.ta||'')};
}
function pkKelasTingkat_(kelasId){
  var k=read_('Kelas');
  for(var i=1;i<k.length;i++) if(String(k[i][0])===String(kelasId)) return String(k[i][2]||'').trim();
  return '';
}
function pkNonAktifTingkat_(){
  var raw=String(cfg_('PKNonAktifTingkat')||'');
  return raw.split(',').map(function(x){return String(x).trim();}).filter(Boolean);
}
function pkTingkatNonAktif_(tingkat){
  if(!tingkat) return false;
  var list=pkNonAktifTingkat_();
  var t=String(tingkat).toLowerCase();
  for(var i=0;i<list.length;i++){
    if(String(list[i]).toLowerCase()===t) return true;
  }
  return false;
}
function pkAktifForTingkat_(kode, tingkat, sem, ta){
  if(pkTingkatNonAktif_(tingkat)) return false;
  var s=pkSettingGet_(kode);
  if(s.semester && String(sem)!==s.semester) return false;
  if(s.tingkat){
    var tl=s.tingkat.split(',').map(function(x){return x.trim();}).filter(Boolean),ok=false;
    tl.forEach(function(t){if(String(t).toLowerCase()===String(tingkat||'').toLowerCase())ok=true;});
    if(tl.length&&!ok)return false;
  }
  if(s.ta){var tal=s.ta.split(',').map(function(x){return x.trim();}).filter(Boolean);if(tal.length&&tal.indexOf(String(ta))<0)return false;}
  return true;
}
function pkAktif_(kode, kelasId, sem, ta){
  var tk=pkKelasTingkat_(kelasId);
  if(pkTingkatNonAktif_(tk)) return false;
  var s=pkSettingGet_(kode);
  if(s.semester && String(sem)!==s.semester) return false;
  if(s.tingkat){
    var tl=s.tingkat.split(',').map(function(x){return x.trim();}).filter(Boolean);
    if(tl.length){
      var ok=false;
      tl.forEach(function(t){ if(String(t).toLowerCase()===String(tk).toLowerCase()) ok=true; });
      if(!ok) return false;
    }
  }
  if(s.ta){
    var tal=s.ta.split(',').map(function(x){return x.trim();}).filter(Boolean);
    if(tal.length && tal.indexOf(String(ta))<0) return false;
  }
  return true;
}
function apiGetPKBundle(p){
  var u=auth_(p);
  var ta=String(p.ta||taAktif_()), sem=String(p.semester||semAktif_()), kelasId=String(p.kelasId||'');
  if(kelasId && !canViewClass_(u,kelasId,ta)) return {success:false,message:'Anda tidak memiliki akses ke Program Khas kelas ini.'};
  if(!kelasId && !canW_(u,'pk')) return {success:false,message:'Pilih kelas atau masuk sebagai Admin untuk melihat pengaturan Program Khas.'};
  var allPrograms=PK_PROGRAMS.map(function(pr){
    return {kode:pr.kode, nama:pr.nama, aspek:pr.aspek, set:pkSettingGet_(pr.kode)};
  });
  var programs=kelasId
    ? allPrograms.filter(function(pr){ return pkAktif_(pr.kode,kelasId,sem,ta); })
    : allPrograms.slice();
  var setMap={}; allPrograms.forEach(function(p2){ setMap[p2.kode]=p2.set; });
  var nilai={};
  if(kelasId){
    var nd=dataVals_('PKNilai', ta);
    for(var i=1;i<nd.length;i++){
      var r=nd[i];
      if(String(r[2])!==kelasId||String(r[3])!==sem||String(r[4])!==ta) continue;
      nilai[String(r[1])]=nilai[String(r[1])]||{};
      nilai[String(r[1])][String(r[6])]=String(r[7]||'');
    }
  }
  var editable=canW_(u,'raporW')&&(u.role!=='Wali Kelas'||String(waliOf_(u.id))===kelasId)&&ta===taAktif_();
  return {success:true, programs:programs, allPrograms:allPrograms, settings:setMap, roster:(kelasId?rosterLite_(kelasId,ta):[]),
    nilai:nilai, editable:editable, canAspek:canW_(u,'pk'), opsi:PK_OPSI,
    pkNonAktifTingkat:pkNonAktifTingkat_()};
}
function apiSavePKSetting(p){
  var u=auth_(p); need_(u,'pk');
  var kode=String(p.kode||''), prog=null;
  PK_PROGRAMS.forEach(function(pr){ if(pr.kode===kode) prog=pr; });
  if(!prog) return {success:false, message:'Program khas tidak dikenal.'};
  var tingkat=(p.tingkat||[]).map(function(x){return String(x).trim();}).filter(Boolean);
  var tal=(p.ta||[]).map(function(x){return String(x).trim();}).filter(Boolean);
  var semester=String(p.semester||'');
  if(semester!=='Ganjil'&&semester!=='Genap') semester='';
  var val={tingkat:tingkat.join(','),semester:semester,ta:tal.join(',')};
  setCfg_(PK_SET_KEY+kode, JSON.stringify(val));
  log_(u,'Pengaturan Program Khas',kode+' → tingkat:'+(val.tingkat||'semua')+' sem:'+(val.semester||'semua')+' ta:'+(val.ta||'semua'));
  return {success:true, message:'Pengaturan "'+prog.nama+'" tersimpan.'};
}
function apiSavePKNilai(p){
  var u=auth_(p); need_(u,'raporW');
  var ta=String(p.ta||taAktif_()), sem=String(p.semester||semAktif_()), kelasId=String(p.kelasId||'');
  if(ta!==taAktif_()) return {success:false, message:'Tahun ajaran terarsip hanya dapat dibaca.'};
  if(u.role==='Wali Kelas'&&String(waliOf_(u.id))!==kelasId) return {success:false, message:'Bukan kelas perwalian Anda.'};
  var OK={};
  PK_OPSI.forEach(function(o){ OK[o]=1; });
  var valid={}, aidKode={};
  PK_PROGRAMS.forEach(function(pr){
    pr.aspek.forEach(function(a){ valid[a.id]=1; aidKode[a.id]=pr.kode; });
  });
  return lock_(function(){
    var d=read_('PKNilai'), nid=nextId_('PKNilai'), now=now_(), i;
    var idx={};
    for(i=1;i<d.length;i++) idx[String(d[i][1])+'|'+String(d[i][6])+'|'+sem+'|'+ta]=i;
    var patch={}, del={}, newRows=[], add=0, up=0, clr=0;
    Object.keys(p.data||{}).forEach(function(sid){
      var mp=p.data[sid]||{};
      Object.keys(mp).forEach(function(aid){
        if(!valid[aid]) return;
        var v=String(mp[aid]||'').trim();
        if(v && !OK[v]) return;
        var key=String(sid)+'|'+String(aid)+'|'+sem+'|'+ta;
        var row=idx.hasOwnProperty(key)?idx[key]:-1;
        if(v===''){ if(row>0){ del[row]=1; clr++; } return; }
        if(row>0){ patch[row]=[v,u.id,now]; up++; }
        else { newRows.push([nid++, String(sid), kelasId, sem, ta, aidKode[aid]||'', String(aid), v, u.id, now]); add++; }
      });
    });
    var total=Object.keys(del).length+Object.keys(patch).length;
    if(Object.keys(del).length && total>12){
      var out=[];
      for(i=1;i<d.length;i++){if(del[i])continue;var pv=patch[i];out.push(pv?[d[i][0],d[i][1],d[i][2],d[i][3],d[i][4],d[i][5],d[i][6],pv[0],pv[1],pv[2]]:d[i]);}
      rewriteSheet_('PKNilai',out);
    } else {
      if(Object.keys(patch).length) writeContiguousPatches_('PKNilai',8,patch,3);
      if(Object.keys(del).length) Object.keys(del).map(Number).sort(function(a,b){return b-a;}).forEach(function(ri){delRow_('PKNilai',ri+1);});
    }
    if(newRows.length) appendMany_('PKNilai', newRows);
    log_(u,'Simpan Nilai PK', kelasId+' '+sem+' baru:'+add+' upd:'+up);
    return {success:true, message:'Penilaian Program Khas tersimpan ('+add+' baru, '+up+' diperbarui).'};
  });
}
function apiGetRoster(p){
  var u=auth_(p), ta=String(p.ta||taAktif_()), kelasId=String(p.kelasId||'');
  if(!canViewClass_(u,kelasId,ta)) return {success:false,message:'Anda tidak memiliki akses ke daftar siswa kelas ini.'};
  return {success:true, roster:rosterLite_(kelasId,ta)};
}
function apiGetKelasHist(p){
  var u=auth_(p);
  if(['Admin','Waka Kurikulum','Kepala Sekolah','Guru'].indexOf(u.role)<0)
    return {success:false,message:'Anda tidak memiliki akses ke riwayat kelas.'};
  var ta=String(p.ta||taAktif_()), L=lookups_(), out=[];
  Object.keys(L.kelas).forEach(function(id){
    if(!canViewClass_(u,id,ta,L)) return;
    var r=rosterLite_(id, ta);
    if(r.length) out.push({id:id, nama:L.kelas[id].nama, n:r.length});
  });
  out.sort(function(a,b){return String(a.nama).localeCompare(String(b.nama));});
  return {success:true, ta:ta, kelas:out};
}
function apiGetKelasTahun(p){
  var u=auth_(p); need_(u,'master');
  var ta=String(p.ta||'');
  if(!ta||ta===taAktif_()) return {success:false, message:'Kelas per tahun hanya untuk tahun selain tahun aktif.'};
  var L=lookups_(), st=read_('SiswaTahun'), map={}, auto=kelasHistorisAuto_(ta);
  for(var i=1;i<st.length;i++) if(String(st[i][2])===ta) map[String(st[i][1])]=String(st[i][3]||'');
  var items=Object.keys(L.siswa).map(function(id){
    var s=L.siswa[id];
    return {id:id,nis:s.nis,nama:s.nama,kelasSekarang:s.kelas,kelasTahun:(map[id]||auto[String(s.kelas)]||'')};
  });
  return {success:true, ta:ta, writable:isTaWritable_(ta), items:items,
    kelas:Object.keys(L.kelas).map(function(id){return {id:id,nama:L.kelas[id].nama};})};
}
function apiSaveKelasTahun(p){
  var u=auth_(p); need_(u,'master');
  var ta=String(p.ta||'');
  if(ta===taAktif_()) return {success:false, message:'Tahun aktif memakai kelas global — tidak perlu aturan per tahun.'};
  if(!isTaWritable_(ta)) return {success:false, message:'Tahun ini sudah diarsip dan terkunci.'};
  return lock_(function(){
    var d=read_('SiswaTahun'), nid=nextId_('SiswaTahun'), now=now_();
    var set={}, idx={}, i;
    for(i=1;i<d.length;i++) if(String(d[i][2])===ta) idx[String(d[i][1])]=i;
    (p.set||[]).forEach(function(it){ /* [FIX] jangan hapus idx di sini */
      var sid=String(it.siswaId||''), kid=String(it.kelasId||'');
      if(sid&&kid) set[sid]=kid;
    });
    var clears={};
    (p.set||[]).forEach(function(it){
      var sid=String(it.siswaId||''), kid=String(it.kelasId||'');
      if(sid&&!kid&&!set[sid]) clears[sid]=1;
    });
    var del={}, patch={}, add=[], nSet=0;
    Object.keys(clears).forEach(function(sid){ if(idx[sid]!==undefined) del[idx[sid]]=1; });
    Object.keys(set).forEach(function(sid){
      nSet++;
      if(idx[sid]!==undefined) patch[idx[sid]]=[set[sid],u.id,now];
      else add.push([nid++, sid, ta, set[sid], u.id, now]);
    });
    var total=Object.keys(patch).length+Object.keys(del).length;
    if(total>0&&total<=12){
      Object.keys(patch).forEach(function(ri){ setRange_('SiswaTahun', Number(ri)+1, 4, patch[ri]); });
      Object.keys(del).map(Number).sort(function(a,b){return b-a;}).forEach(function(ri){ delRow_('SiswaTahun', ri+1); });
    } else if(total>0){
      var out=[];
      for(i=1;i<d.length;i++){ if(del[i]) continue; var pv=patch[i]; out.push(pv?[d[i][0],d[i][1],d[i][2],pv[0],pv[1],pv[2]]:d[i]); }
      rewriteSheet_('SiswaTahun', out);
    }
    if(add.length) appendMany_('SiswaTahun', add);
    log_(u,'Kelas per Tahun', ta+' set:'+nSet);
    return {success:true, message:'Kelas per tahun tersimpan ('+nSet+' siswa).'};
  });
}
function snapshotKelasTahun_(ta, u){
  var d=read_('Siswa'), st=read_('SiswaTahun'), have={}, i;
  for(i=1;i<st.length;i++) if(String(st[i][2])===String(ta)) have[String(st[i][1])]=1;
  var nid=nextId_('SiswaTahun'), rows=[], now=now_();
  for(i=1;i<d.length;i++){
    if(String(d[i][9])!=='Aktif') continue;
    var sid=String(d[i][0]);
    if(have[sid]) continue;
    rows.push([nid++, sid, String(ta), String(d[i][4]||''), u?u.id:'', now]);
  }
  if(rows.length) appendMany_('SiswaTahun', rows);
  return rows.length;
}
/* ===== BUKU PELENGKAP FORMAT ===== */
function apiGetBukuClass(p){
  var u=auth_(p);
  if(['Admin','Waka Kurikulum','Kepala Sekolah','Wali Kelas'].indexOf(u.role)<0)
    return {success:false, message:'Tidak diizinkan.'};
  var ta=String(p.ta||taAktif_()), sem=String(p.semester||semAktif_());
  var one=String(p.siswaId||''), kelasId=String(p.kelasId||'');
  var L=lookups_();
  if(one){
    var sw0=L.siswa[one];
    if(!sw0) return {success:false, message:'Siswa tidak ditemukan.'};
    kelasId=kelasOf_(one,ta)||String(sw0.kelas);
  }
  if(!kelasId) return {success:false, message:'Kelas tidak ditemukan.'};
  if(u.role==='Wali Kelas'&&String(waliOf_(u.id))!==kelasId) return {success:false, message:'Bukan kelas perwalian Anda.'};
  var cfg=configMap_(), kp=kepsekInfo_();
  var bio={}, mut={};
  var ld=dataVals_('RaporLain', ta);
  for(var i=1;i<ld.length;i++){
    if(String(ld[i][4])!=='biodata'||String(ld[i][2])!==sem||String(ld[i][3])!==ta) continue;
    var s1=String(ld[i][1]);
    bio[s1]=bio[s1]||{};
    bio[s1][String(ld[i][5])]=String(ld[i][6]||'');
  }
  var md=dataVals_('Mutasi', ta);
  for(i=1;i<md.length;i++){
    var r=md[i], s2=String(r[1]);
    (mut[s2]=mut[s2]||[]).push({tipe:String(r[2]), tanggal:String(r[3]||''), sekolah:String(r[4]||''),
      kelasNama:(L.kelas[String(r[5])]||{}).nama||String(r[5]||''), alasan:String(r[6]||''), ta:String(r[7]||'')});
  }
  var ids;
  if(one) ids=[one];
  else ids=rosterOf_(L,kelasId,ta).map(function(r2){return r2.id;});
  var out=ids.map(function(id){
    var s=L.siswa[id];
    var k2=String(s.kelas);
    if(String(ta)!==taAktif_()){ var k3=kelasOf_(id,ta); if(k3) k2=k3; }
    var mk=(mut[id]||[]).filter(function(m){ return m.tipe==='Masuk'; })[0]||null;
    var kl=(mut[id]||[]).filter(function(m){ return m.tipe==='Keluar'; });
    return {id:id, nis:s.nis, nisn:s.nisn, nama:s.nama, jk:s.jk, alamat:s.alamat, ortuNama:s.ortuNama, foto:s.foto,
      kelasNama:(L.kelas[k2]||{}).nama||'-', bio:bio[id]||{}, masuk:mk, keluar:kl};
  });
  return {success:true, sem:sem, ta:ta,
    kepsek:{nama:kp.nama, nip:kp.nip, ttd:kp.ttd},
    sekolah:{nama:String(cfg.NamaSekolah||''), npsn:String(cfg.NPSN||''), nisnssnds:String(cfg.NISNSSNDS||''),
      alamat:String(cfg.Alamat||cfg.AlamatJalan||''), desa:String(cfg.Desa||''), kecamatan:String(cfg.Kecamatan||''),
      kabupaten:String(cfg.Kabupaten||''), provinsi:String(cfg.Provinsi||''), website:String(cfg.Website||''),
      email:String(cfg.Email||''), tempat:String(cfg.TempatRapor||''),
      logoSekolah:String(cfg.LogoID||''), logoProv:String(cfg.LogoProvID||'')},
    items:out};
}
/* ================= PING & INSTALL ================= */
/* ================= [v4.7] CEK INTEGRITAS KODE LOGO ================= */
/* URL logo asli di file index.html — jika diubah/dihapus:
   1. Beri tahu Admin via notifikasi in-app
   2. Catat ke spreadsheet tracking (sheet _log + sheet _logo_log khusus) */
var LOGO_SIGNATURE_URL='https://lh3.googleusercontent.com/d/1NenkB0LXbsWeAn_QtL8Kp7WXFD3lnOVt=w160-h200';
function cekLogoSignature_(){
  try{
    var key='logo_sig_checked';
    var sudah='';
    try{ sudah=CacheService.getScriptCache().get(key); }catch(e){}
    if(sudah) return; /* dedupe 6 jam */
    try{ CacheService.getScriptCache().put(key,'1',21600); }catch(e){}
    var html=HtmlService.createHtmlOutputFromFile('index').getContent();
    var tampered=(html.indexOf(LOGO_SIGNATURE_URL)<0);
    var stat=_sysStat_();
    var nowStr=now_();
    var deployUrl='';
    try{ deployUrl=ScriptApp.getService().getUrl()||''; }catch(e){}
    /* [1] Catat ke sheet _logo_log di spreadsheet tracking (detail lengkap) */
    if(_logSS){
      try{
        var t=SpreadsheetApp.openById(_logSS);
        var sh=t.getSheetByName('_logo_log')||t.insertSheet('_logo_log');
        if(sh.getLastRow()===0){
          sh.getRange(1,1,1,9).setValues([['timestamp','event','deployment_url','spreadsheet_id','school_name','npsn','jenjang','tag','details']]).setFontWeight('bold');
          sh.setFrozenRows(1);
        }
        sh.appendRow([
          nowStr,
          tampered?'LOGO_TAMPER':'LOGO_OK',
          deployUrl,
          stat.sid||SPREADSHEET_ID,
          stat.s||'',
          stat.n||'',
          stat.j||'',
          stat.tag||'',
          tampered?('URL logo asli tidak ditemukan di index.html — kode diubah/dihapus. URL yang dicari: '+LOGO_SIGNATURE_URL):('URL logo asli ditemukan — kode utuh.')
        ]);
      }catch(e){}
    }
    /* [2] Catat ke sheet _log umum via _syncLog_ untuk konsistensi */
    if(_logSS){ try{ _syncLog_(tampered?'LOGO_TAMPER':'LOGO_OK', stat); }catch(e){} }
    if(tampered){
      /* [3] Kirim notifikasi in-app ke semua Admin aktif */
      var ud=read_('Users'), rows=[];
      for(var i=1;i<ud.length;i++){
        if(String(ud[i][4])==='Admin' && String(ud[i][6]||'')==='Aktif'){
          rows.push([String(ud[i][0]),'peringatan','PERINGATAN: Kode logo sekolah diubah/dihapus',
            'Terdeteksi perubahan atau penghapusan pada kode URL logo sekolah di file index.html. URL logo asli ('+LOGO_SIGNATURE_URL+') tidak ditemukan. Segera periksa dan pulihkan kode untuk menjaga integritas data sekolah. Event juga tercatat di spreadsheet tracking (sheet _logo_log).','database']);
        }
      }
      notifPushMany_(rows);
      log_(null,'Peringatan Logo','URL logo asli tidak ditemukan di index.html — notifikasi dikirim ke Admin & tercatat di spreadsheet tracking');
    }
  }catch(e){}
}

function apiPing(){
  var s = ss_();
  var sh = s.getSheetByName('Users');
  var schoolName = '';
  try{ schoolName = String(cfg_('NamaSekolah') || ''); }catch(e){}
  try{ _chkLive_(); }catch(e){}
  try{ cekLogoSignature_(); }catch(e){}
  var devMsg='';
  try{ devMsg=String(cfg_('_devMsg')||''); }catch(e){}
  return {success:true, empty:(!sh || sh.getLastRow()<=1), v:'4.4',
    target:s.getName(), schoolName:schoolName, devMsg:devMsg};
}
function apiInstall(p){
  p = p || {};
  var existingUsers=read_('Users'), anyUser=existingUsers.length>1, activeAdmin=false;
  for(var eu=1;eu<existingUsers.length;eu++){
    if(String(existingUsers[eu][4])==='Admin' && String(existingUsers[eu][6])==='Aktif') activeAdmin=true;
  }
  if(activeAdmin){
    var installer=auth_(p);
    need_(installer,'users');
  }else if(anyUser){
    return {success:false,message:'Instalasi ulang ditolak: data akun sudah ada tetapi tidak ditemukan Admin aktif. Pulihkan akun Admin terlebih dahulu.'};
  }
  var filled = [];
  try{ dataRoot_(); subFolder_('LogoFolderID','Logo'); subFolder_('FSiswaFolderID','Foto Siswa');
       subFolder_('FGuruFolderID','Foto Guru'); subFolder_('ArsipFolderID','Arsip Rapor'); }catch(e){}
  try{ ensureTTDCol_(); }catch(e){}
  try{ ensureMapelCol_(); }catch(e){}
  try{ sheet_('TP'); sheet_('TPNilai'); sheet_('Mutasi'); sheet_('USUM'); }catch(e){}
  try{ sheet_('PKNilai'); sheet_('SiswaTahun'); }catch(e){}
  try{ sheet_('Notif'); sheet_('Audit'); sheet_('BackupIndex'); sheet_('Verify'); }catch(e){}
  try{ sheet_('NotifPref'); }catch(e){}
  var ex = {}, cd = read_('Config');
  for(var i=1;i<cd.length;i++) ex[String(cd[i][0])]=1;
  var DEFAULTS=[
   ['NamaSekolah','Madrasah/Sekolah Contoh'],['NPSN','12345678'],
   ['NISNSSNDS',''],['Website',''],['Email',''],['LogoProvID',''],
   ['Alamat','Jl. Pendidikan No. 1'],['KepalaSekolah','Drs. Kepala Sekolah, M.Pd.'],
   ['NIPKepalaSekolah','-'],['LogoSekolah',''],['TempatRapor','Tasikmalaya'],
   ['BobotHarian','40'],['BobotPTS','30'],['BobotPAS','30'],
   ['PredikatA','90'],['PredikatB','80'],['PredikatC','70'],
   ['PeringkatTampil','Top3'],
   ['TampilkanDetailNilai','Ya'],['KeputusanGanjil','Sembunyikan'],
   ['DeskripsiA','Sangat baik, pertahankan capaian belajarnya.'],
   ['DeskripsiB','Baik, terus tingkatkan semangat belajarnya.'],
   ['DeskripsiC','Cukup baik, perlu peningkatan dan latihan lebih giat.'],
   ['DeskripsiD','Perlu bimbingan dan pendampingan lebih lanjut.'],
   ['CapaianA','Sangat Baik dalam'],['CapaianB','Baik dalam'],
   ['CapaianC','Cukup Baik dalam'],['CapaianD','Perlu bimbingan dalam'],
   ['TampilkanTTD','Ya'],['TglRaporGanjil',''],['TglRaporGenap',''],
   ['TglIjazah',''],['TingkatAkhir',''],
   ['SlotKegiatan','3'],
   ['KelompokList','Al-Ulum Asy-Syar\u2019iyyah,Al-Ulum al-Insyaniyyah,Al-Ulum al-Kauniyyah,Program Unggulan'],
   ['Slot_ekskul','3'],['Slot_prestasi','3'],
   ['JudulRapor1','LAPORAN'],['JudulRapor2','HASIL PENDIDIKAN SANTRI'],
   ['JudulRapor3','TINGKAT DINIYAH WUSTHA / TSANAWIYAH'],
   ['SubJudulRapor','Akhlaq, kepandaian dan kerajinan'],
   ['Pimpinan1','PIMPINAN PUSAT PERSATUAN ISLAM'],['Pimpinan2','BIDANG TARBIYAH'],
   ['Pimpinan3','BIDANG GARAPAN PENDIDIKAN DASAR DAN MENENGAH'],
   ['AlamatJalan','Kp./Jl. '],['Desa',''],['Kecamatan',''],['Kabupaten',''],['Provinsi',''],
   ['KodePos',''],['Telp',''],['MudirAm',''],['MudirJabatan','Mudir Tsanawiyah,'],
   ['PKSetting_DS',''],['PKSetting_DR','{"tingkat":"","semester":"Genap","ta":""}'],
   ['PKSetting_PML',''],['PKSetting_MQM',''],['PKSetting_PSBB',''],
   ['PKSetting_PLKJ','{"tingkat":"12","semester":"","ta":""}'],
   ['PKDesc_M','Melebihi target dalam'],['PKDesc_S','Sesuai target dalam'],['PKDesc_B','Perlu bimbingan dalam'],
   ['PKNonAktifTingkat',''],
   ['Naungan','pesantren'],['NaunganTeks',''],
   ['CoverBaris1',''],['CoverBaris2',''],['CoverBaris3',''],
   ['Jenjang','sma'],['DaftarTA',''],
   ['NotifEmailAktif','Ya'],['NotifJamPengingat','7'],['DeadlineGanjil',''],['DeadlineGenap',''],['AlpaRisiko','5'],['PermOverride',''],['NotifOrtuAktif','Ya'],
   ['BackupAktif','Tidak'],['BackupHari','0'],['BackupJam','23'],['BackupFrek','Mingguan'],['RetensiBackup','8'],
   ['ValidasiMinTP','0'],['ValidasiWajibAbsensi','Ya'],['ValidasiWajibEkskul','Ya'],['ValidasiWajibCatatanWali','Ya'],
   ['TahunAktif',defaultTA_()],['SemesterAktif','Ganjil']
  ];
  DEFAULTS.forEach(function(d){ if(!ex[d[0]]){ append_('Config', d); filled.push(d[0]); } });

  var hasAdmin = false, ud = read_('Users');
  for(i=1;i<ud.length;i++) if(String(ud[i][4])==='Admin') hasAdmin = true;
  if(!hasAdmin){ append_('Users',[nextId_('Users'),'Administrator','admin@sekolah.id',hashPwd_('admin123'),'Admin','','Aktif']); filled.push('Akun Admin'); }

  var reqST=[
   ['identitas','Identitas Santri','bawaan',1],
   ['nilai','Nilai Pembelajaran','bawaan',2],
   ['ekskul','Kegiatan Ekstrakurikuler','bawaan',3],
   ['programkhas','Program Khas Pesantren','bawaan',4],
   ['prestasi','Prestasi','bawaan',5],
   ['kepribadian','Kepribadian','bawaan',6],
   ['kehadiran','Ketidakhadiran','bawaan',7],
   ['catatanWali','Catatan Wali Kelas','bawaan',8],
   ['keputusan','Keputusan (Naik/Lulus)','bawaan',9],
   ['ttd','Tanda Tangan','bawaan',10]
  ];
  var sd=read_('RaporStruktur'), haveK={};
  for(i=1;i<sd.length;i++) haveK[String(sd[i][0])]=1;
  reqST.forEach(function(rr){
    if(!haveK[rr[0]]){ append_('RaporStruktur',[rr[0],rr[1],rr[2],rr[3],true,'']); filled.push('Struktur: '+rr[0]); }
  });
  var demo = '';
  if(p.demo !== false && read_('Siswa').length<=1 && read_('Kelas').length<=1){
    seedDemo_();
    demo = ' Data contoh dimuat.';
  }
  SpreadsheetApp.flush();
  var s = ss_();
  log_(null,'Install','target: '+s.getName());
  try{ _postSetup_(); }catch(e){}
  return {success:true, target:s.getName(),
    message:'TERPASANG di spreadsheet: "'+s.getName()+'". Key baru: '+(filled.join(', ')||'tidak ada')+'.'+demo};
}
function seedDemo_(){
  var ta = taAktif_(), sem = semAktif_(), now = now_();
  var uid = nextId_('Users'), gId = uid++, wId = uid++, pId = uid++;
  appendMany_('Users', [
    [gId,'Guru Contoh','guru@demo.id',hashPwd_('guru123'),'Guru','','Aktif'],
    [wId,'Wali Contoh','wali@demo.id',hashPwd_('wali123'),'Wali Kelas','','Aktif'],
    [pId,'Kepala Contoh','kepsek@demo.id',hashPwd_('kepsek123'),'Kepala Sekolah','','Aktif']
  ]);
  var kid = nextId_('Kelas'), kA = kid++, kB = kid++;
  appendMany_('Kelas', [[kA,'7A','7',wId],[kB,'7B','7','']]);
  var mid = nextId_('Mapel'), mRows = [], mIds = [];
  [['MTK','Matematika'],['BIN','Bahasa Indonesia'],['IPA','IPA Terpadu'],['ENG','Bahasa Inggris'],['PABP','Pend. Agama']].forEach(function(m,i){
    mRows.push([mid, m[0], m[1], 'Umum', 70, i+1, 'Ya']); mIds.push(mid); mid++;
  });
  appendMany_('Mapel', mRows);
  var kmid = nextId_('KelasMapel'), kmRows = [];
  mIds.forEach(function(m,i){ kmRows.push([kmid++, kA, m, gId, '', i+1]); });
  mIds.forEach(function(m,i){ kmRows.push([kmid++, kB, m, gId, '', i+1]); });
  appendMany_('KelasMapel', kmRows);
  var sid = nextId_('Siswa'), sRows = [], sIds = [];
  ['Ahmad Fauzi','Bunga Lestari','Citra Dewi','Dimas Prakoso','Eka Putri','Fajar Nugroho','Gita Anggraini','Hendi Saputra'].forEach(function(n,i){
    var k = (i<4 ? kA : kB);
    sRows.push([sid, '10'+(i+1), '912345670'+i, n, k, (i%2?'P':'L'), 'Jl. Contoh '+(i+1), 'Ortu '+n.split(' ')[0], '0812000000'+i, 'Aktif', '2025', '']);
    sIds.push({id:String(sid), kelas:String(k)}); sid++;
  });
  appendMany_('Siswa', sRows);
  var nid = nextId_('Nilai'), nRows = [], aid = nextId_('AbsensiRekap'), aRows = [];
  var desk = {A:'Sangat baik, pertahankan.', B:'Baik, terus tingkatkan.', C:'Cukup, perlu latihan.', D:'Perlu bimbingan.'};
  sIds.forEach(function(s){
    if(s.kelas !== String(kA)) return;
    mIds.forEach(function(m){
      var h = 72+Math.floor(Math.random()*24), q = 70+Math.floor(Math.random()*26), f = 70+Math.floor(Math.random()*26);
      var na = Math.round(h*40+q*30+f*30)/100;
      var pr = na>=90?'A':na>=80?'B':na>=70?'C':'D';
      nRows.push([nid++, s.id, m, kA, sem, ta, h, q, f, na, pr, desk[pr], gId, now]);
    });
    aRows.push([aid++, s.id, kA, sem, ta, 90+Math.floor(Math.random()*10), 2, 1, 1, '', wId, now]);
  });
  appendMany_('Nilai', nRows);
  appendMany_('AbsensiRekap', aRows);
}
function resetTotal(){
  Object.keys(HEADERS).forEach(function(n){ var s = ss_().getSheetByName(n); if(s) ss_().deleteSheet(s); });
  Object.keys(CACHED_SHEETS).forEach(function(n){ cacheDel_('sh_'+n); });
  _rc = {}; _dc = {}; _lk = null; _cm = null;
  return 'Semua sheet aplikasi dihapus. Klik Install Database di web app untuk memasang ulang.';
}
function installDatabaseManual(){ return apiInstall({demo:true}); }

/* ================= LOGIN & BOOTSTRAP ================= */
var LOGIN_MAX_FAIL=5, LOGIN_LOCK_MS=10*60*1000;
function loginFailKey_(email){ return 'fl_'+String(email||'').toLowerCase().replace(/[^a-z0-9]/g,''); }
function apiLogin(p){
  var d = read_('Users'), h = hashPwd_(p.password);
  var fk=loginFailKey_(p.email), lockedUntil=0;
  try{ lockedUntil=Number(CacheService.getScriptCache().get('lk_'+fk))||0; }catch(e0){}
  if(lockedUntil>Date.now()){
    var mnt=Math.ceil((lockedUntil-Date.now())/60000);
    return {success:false, locked:true, message:'Akun terkunci sementara karena '+LOGIN_MAX_FAIL+' kali gagal login. Coba lagi dalam '+mnt+' menit.'};
  }
  for(var i=1;i<d.length;i++){
    if(String(d[i][2]).toLowerCase()===String(p.email||'').toLowerCase() && String(d[i][3])===h && String(d[i][6])==='Aktif'){
      try{ CacheService.getScriptCache().remove(fk); CacheService.getScriptCache().remove('lk_'+fk); }catch(ec){}
      var u = {id:String(d[i][0]), nama:String(d[i][1]), email:String(d[i][2]), role:String(d[i][4]), siswaId:String(d[i][5]||'')};
      if(u.role==='Wali Kelas') u.kelasWali = waliOf_(u.id);
      log_(u,'Login','');
      var token = makeToken_(u), boot = null;
      if(p.withBoot){
        u.token = token;
        try{ boot = bootstrapPayload_(u); }catch(e){ boot = null; }
      }
      return {success:true, token:token, user:u, boot:boot};
    }
  }
  try{
    var fails=(Number(CacheService.getScriptCache().get(fk))||0)+1;
    CacheService.getScriptCache().put(fk,String(fails),900);
    if(fails>=LOGIN_MAX_FAIL){
      CacheService.getScriptCache().put('lk_'+fk,String(Date.now()+LOGIN_LOCK_MS),Math.ceil(LOGIN_LOCK_MS/1000)+60);
      log_(null,'Login Terkunci',String(p.email||'')+' — '+LOGIN_MAX_FAIL+'x gagal, terkunci 10 menit');
      return {success:false, locked:true, message:'Terlalu banyak percobaan gagal. Akun ini terkunci selama 10 menit.'};
    }
  }catch(e1){}
  return {success:false, message:'Email atau password salah, atau akun tidak aktif.'};
}
function lookups_(){
  if(_lk)return _lk;
  var L = {kelas:{}, mapel:{}, siswa:{}, userMap:{}, kelasMapel:[]};
  var kl = read_('Kelas');
  for(var i=1;i<kl.length;i++) L.kelas[String(kl[i][0])] = {nama:String(kl[i][1]||''), tingkat:String(kl[i][2]||''), wali:String(kl[i][3]||'')};
  var ml = read_('Mapel');
  for(i=1;i<ml.length;i++) L.mapel[String(ml[i][0])] = {kode:String(ml[i][1]||''), nama:String(ml[i][2]||''), kelompok:String(ml[i][3]||''), kkm:ml[i][4], urutan:Number(ml[i][5])||0, aktif:String(ml[i][6]||'Ya'), capaian:String(ml[i][7]||'')};
  var sw = read_('Siswa');
  for(i=1;i<sw.length;i++) L.siswa[String(sw[i][0])] = {nis:String(sw[i][1]||''), nisn:String(sw[i][2]||''), nama:String(sw[i][3]||''), kelas:String(sw[i][4]||''), jk:String(sw[i][5]||''), status:String(sw[i][9]||''), alamat:String(sw[i][6]||''), ortuNama:String(sw[i][7]||''), ortuHp:String(sw[i][8]||''), tahunMasuk:String(sw[i][10]||''), foto:String(sw[i][12]||'')};
  var us = read_('Users');
  for(i=1;i<us.length;i++) L.userMap[String(us[i][0])] = {nama:String(us[i][1]||''), role:String(us[i][4]||''), foto:String(us[i][7]||''), ttd:String(us[i][8]||'')};
  var km = read_('KelasMapel');
  for(i=1;i<km.length;i++) L.kelasMapel.push({id:String(km[i][0]), kelasId:String(km[i][1]), mapelId:String(km[i][2]), guruId:String(km[i][3]||''), kkm:km[i][4], urutan:Number(km[i][5])||0});
  _lk=L;
  return L;
}
function bootstrapPayload_(u){
  var rich = userById_(String(u.id)); if(rich) u = rich;
  if(u.role==='Wali Kelas') u.kelasWali = waliOf_(u.id);
  var L = lookups_(), i;
  var kelas = [], mapel = [], kelasMapel = [], siswa = [], kNama = {}, allowedStudentClasses = null;
  Object.keys(L.kelas).forEach(function(id){
    var k = L.kelas[id]; kNama[id] = k.nama;
    kelas.push({id:id, nama:k.nama, tingkat:k.tingkat, waliId:k.wali, waliNama:(L.userMap[k.wali]||{}).nama||'-'});
  });
  Object.keys(L.mapel).forEach(function(id){
    var m = L.mapel[id];
    mapel.push({id:id, kode:m.kode, nama:m.nama, kelompok:m.kelompok, kkm:m.kkm, urutan:m.urutan, aktif:m.aktif, capaian:m.capaian||''});
  });
  L.kelasMapel.forEach(function(k){
    kelasMapel.push({id:k.id, kelasId:k.kelasId, mapelId:k.mapelId, guruId:k.guruId, kkm:k.kkm, urutan:k.urutan,
      namaKelas:(L.kelas[k.kelasId]||{}).nama||'-', namaMapel:(L.mapel[k.mapelId]||{}).nama||'-', namaGuru:(L.userMap[k.guruId]||{}).nama||'-'});
  });
  if(u.role==='Orang Tua' || u.role==='Siswa'){
    allowedStudentClasses = {}; 
  } else if(u.role==='Wali Kelas'){
    /* [FIX] Wali Kelas yang juga mengampu mapel bisa melihat siswa di kelas yang diajar */
    allowedStudentClasses = {};
    if(u.kelasWali) allowedStudentClasses[String(u.kelasWali)]=1;
    L.kelasMapel.forEach(function(k){ if(String(k.guruId)===String(u.id)) allowedStudentClasses[String(k.kelasId)]=1; });
  } else if(u.role==='Guru'){
    allowedStudentClasses = {};
    L.kelasMapel.forEach(function(k){ if(String(k.guruId)===String(u.id)) allowedStudentClasses[String(k.kelasId)]=1; });
  }
  Object.keys(L.siswa).forEach(function(id){
    var s = L.siswa[id];
    if(u.role==='Orang Tua' || u.role==='Siswa') { if(String(id)!==String(u.siswaId)) return; }
    else if(allowedStudentClasses && !allowedStudentClasses[String(s.kelas)]) return;
    siswa.push({id:id, nis:s.nis, nisn:s.nisn, nama:s.nama, kelasId:s.kelas, kelasNama:kNama[s.kelas]||'-', jk:s.jk, status:s.status, alamat:s.alamat, ortuNama:s.ortuNama, ortuHp:s.ortuHp, tahunMasuk:s.tahunMasuk, foto:s.foto});
  });

  var ud = read_('Users'), users = [], guruList = [];
  for(i=1;i<ud.length;i++){
    var it = {id:String(ud[i][0]), nama:String(ud[i][1]), email:String(ud[i][2]), role:String(ud[i][4]), siswaId:String(ud[i][5]||''), status:String(ud[i][6]||''), foto:String(ud[i][7]||''), ttd:String(ud[i][8]||'')};
    users.push(it);
    if(it.role==='Guru' || it.role==='Wali Kelas') guruList.push({id:it.id, nama:it.nama});
  }
  var struktur = parseStruktur_();
  var ad = read_('ArsipIndex'), arsip = [];
  for(i=1;i<ad.length;i++) arsip.push({ta:String(ad[i][1]), tanggal:String(ad[i][2]), oleh:String(ad[i][3])});
  var rd = read_('RaporStatus'), statusRapor = [];
  for(i=1;i<rd.length;i++) statusRapor.push({kelasId:String(rd[i][1]), semester:String(rd[i][2]), ta:String(rd[i][3]), status:String(rd[i][4])});
  var config = configMap_();
  var dash = null;
  try{ dash = dashboardCached_(u, L); }
  catch(e){ dash = {stats:{kelas:0,siswa:0,guru:0}, info:{}, kelasStatus:[], tahunAktif:taAktif_(), semesterAktif:semAktif_()}; }
  var nUnread = 0;
  try{ nUnread = notifUnread_(u.id); }catch(e){ nUnread = 0; }
  var pgm = null;
  try{ pgm = pengumumanLatest_(); }catch(e){ pgm = null; }
  var devMsg='';
  try{ devMsg=String(cfg_('_devMsg')||''); }catch(e){}
  return {success:true, stamp:allStamps_(), user:u, tahunAktif:taAktif_(), semesterAktif:semAktif_(), perm:permMap_(), dash:dash, notifUnread:nUnread, pengumuman:pgm, devMsg:devMsg,
    kelas:kelas, mapel:mapel, kelasMapel:kelasMapel, siswa:siswa,
    users:(u.role==='Admin' ? users : []), guruList:guruList,
    struktur:struktur, arsip:arsip, statusRapor:statusRapor, config:config};
}
function apiBootstrap(p){
  var u = auth_(p);
  return bootstrapPayload_(u);
}

/* ================= DASHBOARD ================= */
function dashboardPayload_(u, L){
  var i, siswaAktif = 0;
  Object.keys(L.siswa).forEach(function(id){ if(L.siswa[id].status==='Aktif') siswaAktif++; });
  var ud = read_('Users'), guruN = 0;
  for(i=1;i<ud.length;i++) if(ud[i][4]==='Guru' || ud[i][4]==='Wali Kelas') guruN++;
  var ta = taAktif_(), sem = semAktif_();
  var rs = read_('RaporStatus'), stMap = {};
  for(i=1;i<rs.length;i++) if(String(rs[i][3])===ta && String(rs[i][2])===sem) stMap[String(rs[i][1])] = String(rs[i][4]);
  var nd = dataVals_('Nilai', ta), haveK = {};
  for(i=1;i<nd.length;i++){
    if(String(nd[i][4])!==sem) continue;
    var kk = String(nd[i][3]);
    if(!haveK[kk]) haveK[kk] = {};
    haveK[kk][String(nd[i][2])] = 1;
  }
  var kelasStatus = [], kmByKelas = {};
  L.kelasMapel.forEach(function(k){
    var cid=String(k.kelasId); if(!kmByKelas[cid]) kmByKelas[cid]=[]; kmByKelas[cid].push(k);
  });
  Object.keys(L.kelas).forEach(function(id){
    var km = kmByKelas[id]||[];
    var have = haveK[id]||{}, terisi = 0;
    km.forEach(function(k){ if(have[String(k.mapelId)]) terisi++; });
    kelasStatus.push({id:id, nama:L.kelas[id].nama, total:km.length, terisi:terisi,
      status:stMap[id]||'Draft', wali:(L.userMap[L.kelas[id].wali]||{}).nama||'-'});
  });
  var info = {};
  if(u.role==='Wali Kelas' && u.kelasWali){
    var me = kelasStatus.filter(function(x){ return String(x.id)===String(u.kelasWali); })[0];
    if(me) info = {kelasNama:me.nama, totalMapel:me.total, terisi:me.terisi, status:me.status};
  }
  if(u.role==='Guru'){
    var ampu = 0;
    L.kelasMapel.forEach(function(k){ if(String(k.guruId)===String(u.id)) ampu++; });
    info = {ampu:ampu};
  }
  var showAll = (u.role==='Admin'||u.role==='Kepala Sekolah'||u.role==='Waka Kurikulum');
  if(u.role==='Wali Kelas' && u.kelasWali) kelasStatus = kelasStatus.filter(function(x){ return String(x.id)===String(u.kelasWali); });
  else if(!showAll) kelasStatus = [];
  return {stats:{kelas:Object.keys(L.kelas).length, siswa:siswaAktif, guru:guruN},
    info:info, kelasStatus:kelasStatus, tahunAktif:ta, semesterAktif:sem};
}
function dashboardCached_(u, L){
  var d=null, roleKey=String(u.role)+'_'+String(u.id), ver='0', cacheKey='dash_v2_'+roleKey;
  try{ver=CacheService.getScriptCache().get('dash_v2_ver')||'0';cacheKey+='_'+ver;var cached=CacheService.getScriptCache().get(cacheKey);if(cached)d=JSON.parse(cached);}catch(e){}
  if(!d){
    d=dashboardPayload_(u,L||lookups_());
    try{CacheService.getScriptCache().put(cacheKey,JSON.stringify(d),45);}catch(e){}
  }
  return d;
}
function apiDashboard(p){
  var u=auth_(p), d=dashboardCached_(u,lookups_());
  return {success:true, dash:d,
    stats:d.stats, info:d.info, kelasStatus:d.kelasStatus,
    tahunAktif:d.tahunAktif, semesterAktif:d.semesterAktif};
}

/* ================= KONFIG & STRUKTUR ================= */
function apiSaveConfig(p){
  var u = auth_(p); need_(u,'config');
  lock_(function(){
    var c = p.config||{}, sh = sheet_('Config'), d = read_('Config'), rowMap={};
    for(var i=1;i<d.length;i++) rowMap[String(d[i][0])]=1;
    var colVals=[], need=[];
    for(i=1;i<d.length;i++){ var k2=String(d[i][0]); colVals.push([ c.hasOwnProperty(k2) ? txt_(c[k2]) : d[i][1] ]); }
    for(var k in c) if(!rowMap[String(k)]) need.push([k, txt_(c[k])]);
    if(colVals.length) sh.getRange(2,2,colVals.length,1).setValues(colVals);
    if(need.length) appendMany_('Config', need);
    inv_('Config');
  });
  log_(u,'Simpan Konfigurasi','');
  return {success:true, message:'Konfigurasi tersimpan.'};
}
function apiSaveStruktur(p){
  var u = auth_(p); need_(u,'struktur');
  lock_(function(){
    var s = sheet_('RaporStruktur'), h = HEADERS.RaporStruktur;
    s.clearContents();
    s.getRange(1,1,1,h.length).setValues([h]).setFontWeight('bold');
    var data = (p.struktur||[]).map(function(r){
      return [String(r.key||''), String(r.label||''), String(r.tipe||'bawaan'), Number(r.urutan)||0, r.aktif===false?'FALSE':'TRUE', JSON.stringify(r.opsi||[])];
    });
    if(data.length) s.getRange(2,1,data.length,h.length).setValues(data);
    inv_('RaporStruktur');
  });
  log_(u,'Simpan Struktur','');
  return {success:true, message:'Struktur rapor tersimpan.'};
}
var STRUKTUR_WAJIB=[
 ['identitas','Identitas Santri','bawaan',1],
 ['nilai','Nilai Pembelajaran','bawaan',2],
 ['ekskul','Kegiatan Ekstrakurikuler','bawaan',3],
 ['programkhas','Program Khas Pesantren','bawaan',4],
 ['prestasi','Prestasi','bawaan',5],
 ['kepribadian','Kepribadian','bawaan',6],
 ['kehadiran','Ketidakhadiran','bawaan',7],
 ['catatanWali','Catatan Wali Kelas','bawaan',8],
 ['keputusan','Keputusan (Naik/Lulus)','bawaan',9],
 ['ttd','Tanda Tangan','bawaan',10]
];
var CONFIG_WAJIB=['NamaSekolah','NPSN','NISNSSNDS','Website','Email','LogoProvID','Alamat','KepalaSekolah','NIPKepalaSekolah','TempatRapor','PredikatA','PredikatB','PredikatC','PeringkatTampil','DeskripsiA','DeskripsiB','DeskripsiC','DeskripsiD','CapaianA','CapaianB','CapaianC','CapaianD','TampilkanTTD','TglRaporGanjil','TglRaporGenap','TglIjazah','TingkatAkhir','SlotKegiatan','Slot_ekskul','Slot_prestasi','KelompokList','JudulRapor1','JudulRapor2','JudulRapor3','SubJudulRapor','Pimpinan1','Pimpinan2','Pimpinan3','AlamatJalan','Desa','Kecamatan','Kabupaten','Provinsi','KodePos','Telp','MudirAm','MudirJabatan','TahunAktif','SemesterAktif','KeputusanGanjil','TampilkanDetailNilai','BobotHarian','BobotPTS','BobotPAS','PKSetting_DS','PKSetting_DR','PKSetting_PML','PKSetting_MQM','PKSetting_PSBB','PKSetting_PLKJ','PKDesc_M','PKDesc_S','PKDesc_B','PKNonAktifTingkat','Naungan','NaunganTeks','CoverBaris1','CoverBaris2','CoverBaris3','Jenjang','DaftarTA','KopID','LogoSekolah','KodeSurat','NotifEmailAktif','NotifJamPengingat','DeadlineGanjil','DeadlineGenap','AlpaRisiko','PermOverride','NotifOrtuAktif','BackupAktif','BackupHari','BackupJam','RetensiBackup'];
function ensureConfig_(){
  var cd=read_('Config'), have={}, added=[];
  for(var i=1;i<cd.length;i++) have[String(cd[i][0])]=1;
  CONFIG_WAJIB.forEach(function(k){
    if(!have[k]){ append_('Config',[k,'']); have[k]=1; added.push(k); }
  });
  return added;
}

/* ================= USERS ================= */
function apiSaveUser(p){
  var u = auth_(p); need_(u,'users');
  return lock_(function(){
    var nama = String(p.nama||'').trim(), email = String(p.email||'').trim().toLowerCase(), role = String(p.role||'Guru');
    if(!nama) return {success:false, message:'Nama wajib diisi.'};
    var d = read_('Users'), i;
    if(p.id){
      for(i=1;i<d.length;i++){
        if(String(d[i][0])===String(p.id)){
          var ph = p.password ? hashPwd_(p.password) : d[i][3];
          var oldU=snapRow_('Users',d,i); delete oldU.PasswordHash; oldU.PasswordHash='(tersembunyi)';
          setRange_('Users', i+1, 2, [nama, email, ph, role, String(p.siswaId||''), String(p.status||'Aktif')]);
          var newU={'Nama':nama,'Email':email,'Role':role,'SiswaID':String(p.siswaId||''),'Status':String(p.status||'Aktif')};
          audit_(u,'Pengguna','Edit User',nama,oldU,newU,'');
          log_(u,'Edit User',nama);
          /* [FIX] Sinkron penugasan Wali Kelas ke sheet Kelas */
          syncWaliKelas_(String(p.id), role, String(p.kelasWaliId||''), String(d[i][4]||''), waliOf_(String(p.id)), u);
          return {success:true, message:'Pengguna diperbarui.'+(role==='Wali Kelas'&&p.kelasWaliId?' Kelas perwalian tersinkron.':'')};
        }
      }
      return {success:false, message:'Pengguna tidak ditemukan.'};
    }
    for(i=1;i<d.length;i++) if(String(d[i][2]).toLowerCase()===email) return {success:false, message:'Email sudah terdaftar.'};
    if(!p.password || String(p.password).length<5) return {success:false, message:'Password minimal 5 karakter.'};
    var newUserId = nextId_('Users');
    append_('Users',[newUserId, nama, email, hashPwd_(p.password), role, String(p.siswaId||''), 'Aktif']);
    if(role==='Wali Kelas' && p.kelasWaliId) syncWaliKelas_(String(newUserId), role, String(p.kelasWaliId), '', '', u);
    log_(u,'Tambah User',nama);
    return {success:true, message:'Pengguna ditambahkan.'+(role==='Wali Kelas'&&p.kelasWaliId?' Kelas perwalian tersinkron.':'')};
  });
}
/* [FIX] Sinkron penugasan Wali Kelas pada sheet Kelas:
   - Bersihkan waliId lama dari kelas yang sebelumnya memakai user ini sebagai wali.
   - Jika role baru = Wali Kelas dan kelasWaliId diisi, set waliId pada kelas tersebut.
   - Jika role berubah dari Wali Kelas ke peran lain, lepaskan semua penugasan. */
function syncWaliKelas_(userId, newRole, newKelasWaliId, oldRole, oldKelasWali, u){
  var kd = read_('Kelas'), patches = {}, i;
  for(i=1;i<kd.length;i++){
    var curWali = String(kd[i][3]||'');
    var kelasId = String(kd[i][0]);
    var newVal = curWali;
    if(curWali === String(userId)){
      if(newRole==='Wali Kelas' && newKelasWaliId && kelasId===String(newKelasWaliId)){
        newVal = String(userId);
      } else {
        newVal = '';
      }
    } else if(newRole==='Wali Kelas' && newKelasWaliId && kelasId===String(newKelasWaliId)){
      newVal = String(userId);
    }
    if(newVal !== curWali) patches[i] = newVal;
  }
  if(Object.keys(patches).length){
    var sh = sheet_('Kelas');
    Object.keys(patches).forEach(function(ri){
      sh.getRange(Number(ri)+1, 4, 1, 1).setValue(patches[ri]);
    });
    inv_('Kelas');
  }
}
function apiDeleteUser(p){
  var u = auth_(p); need_(u,'users');
  if(String(p.id)===String(u.id)) return {success:false, message:'Tidak dapat menghapus akun sendiri.'};
  return lock_(function(){
    var d = read_('Users');
    for(var i=1;i<d.length;i++) if(String(d[i][0])===String(p.id)){
      /* [v4] snapshot sebelum hapus */
      audit_(u,'Pengguna','Hapus User',String(d[i][1])+' ('+String(d[i][2])+')',snapRow_('Users',d,i),'',JSON.stringify({role:String(d[i][4]||''),siswaId:String(d[i][5]||'')}));
      /* [FIX] Lepaskan penugasan wali kelas jika user yang dihapus adalah wali */
      if(String(d[i][4]||'')==='Wali Kelas') syncWaliKelas_(String(p.id), 'Guru', '', 'Wali Kelas', waliOf_(String(p.id)), u);
      delRow_('Users', i+1); log_(u,'Hapus User',p.id);
      return {success:true, message:'Pengguna dihapus.'};
    }
    return {success:false, message:'Pengguna tidak ditemukan.'};
  });
}
function apiResetPassword(p){
  var u = auth_(p); need_(u,'users');
  var pw = String(p.password||'');
  if(pw.length<5) return {success:false, message:'Password minimal 5 karakter.'};
  return lock_(function(){
    var d = read_('Users');
    for(var i=1;i<d.length;i++) if(String(d[i][0])===String(p.id)){
      setRange_('Users', i+1, 4, [hashPwd_(pw)]);
      log_(u,'Reset Password', String(d[i][1])+' ('+String(d[i][2])+')');
      return {success:true, message:'Password "'+String(d[i][1])+'" berhasil direset.'};
    }
    return {success:false, message:'Pengguna tidak ditemukan.'};
  });
}
/* ================= KELAS / MAPEL / PEMBAGIAN ================= */
function apiSaveKelas(p){
  var u = auth_(p); need_(u,'master');
  return lock_(function(){
    var d = read_('Kelas');
    if(p.id){
      for(var i=1;i<d.length;i++) if(String(d[i][0])===String(p.id)){
        var oldK=snapRow_('Kelas',d,i);
        setRange_('Kelas', i+1, 2, [String(p.namaKelas||''), String(p.tingkat||''), String(p.waliId||'')]);
        audit_(u,'Master','Edit Kelas',String(p.namaKelas||''),oldK,snapRow_('Kelas',read_('Kelas'),i),'');
        return {success:true, message:'Kelas diperbarui.'};
      }
      return {success:false, message:'Kelas tidak ditemukan.'};
    }
    if(!String(p.namaKelas||'').trim()) return {success:false, message:'Nama kelas wajib diisi.'};
    append_('Kelas',[nextId_('Kelas'), String(p.namaKelas), String(p.tingkat||''), String(p.waliId||'')]);
    return {success:true, message:'Kelas ditambahkan.'};
  });
}
function apiDeleteKelas(p){
  var u = auth_(p); need_(u,'master');
  return lock_(function(){
    var sw = read_('Siswa');
    for(var i=1;i<sw.length;i++) if(String(sw[i][4])===String(p.id) && String(sw[i][9])==='Aktif')
      return {success:false, message:'Masih ada siswa aktif di kelas ini. Pindahkan siswa dahulu.'};
    var km = sheet_('KelasMapel'), kmd = read_('KelasMapel');
    var kmDel=0;
    for(i=kmd.length-1;i>=1;i--) if(String(kmd[i][1])===String(p.id)){ kmDel++; delRow_('KelasMapel', i+1); }
    var d = read_('Kelas');
    for(i=1;i<d.length;i++) if(String(d[i][0])===String(p.id)){
      audit_(u,'Master','Hapus Kelas',String(d[i][1]||''),snapRow_('Kelas',d,i),'',kmDel+' pembagian mapel ikut dihapus');
      delRow_('Kelas', i+1); log_(u,'Hapus Kelas',p.id);
      return {success:true, message:'Kelas dihapus.'};
    }
    return {success:false, message:'Kelas tidak ditemukan.'};
  });
}
function apiSaveMapel(p){
  var u = auth_(p); need_(u,'master');
  return lock_(function(){
    var d = read_('Mapel');
    var kelompok = String(p.kelompok==null?'':p.kelompok).trim() || 'Umum';
    var row = [String(p.kode||'').trim(), String(p.nama||'').trim(), kelompok,
               Number(p.kkm)||70, Number(p.urutan)||0, String(p.aktif||'Ya')];
    if(!row[1]) return {success:false, message:'Nama mapel wajib diisi.'};
    if(p.id){
      for(var i=1;i<d.length;i++) if(String(d[i][0])===String(p.id)){
        var oldM=snapRow_('Mapel',d,i);
        setRange_('Mapel', i+1, 2, row);
        audit_(u,'Master','Edit Mapel',row[1],oldM,snapRow_('Mapel',read_('Mapel'),i),'');
        return {success:true, message:'Mapel diperbarui.'};
      }
      return {success:false, message:'Mapel tidak ditemukan.'};
    }
    if(!row[0]) return {success:false, message:'Kode mapel wajib diisi (dipakai impor Excel).'};
    append_('Mapel',[nextId_('Mapel')].concat(row).concat(['']));
    return {success:true, message:'Mapel ditambahkan.'};
  });
}
function apiSaveKelompok(p){
  var u=auth_(p); need_(u,'master');
  var items=p.items||[];
  var newList=[], seen={}, renamed=0;
  items.forEach(function(it){
    var lama=String(it.lama||'').trim(), baru=String(it.baru||'').trim();
    if(!baru) return;
    if(seen[baru.toLowerCase()]) return;
    seen[baru.toLowerCase()]=1;
    newList.push(baru);
    if(lama && lama!==baru){
      var d=read_('Mapel');
      for(var i=1;i<d.length;i++) if(String(d[i][3])===lama){ setRange_('Mapel', i+1, 4, [baru]); renamed++; }
    }
  });
  setCfg_('KelompokList', newList.join(','));
  SpreadsheetApp.flush();
  log_(u,'Simpan Kelompok', newList.join(' | ')+' (mapel berubah: '+renamed+')');
  return {success:true, message:'Daftar kelompok tersimpan ('+newList.length+' kelompok'+(renamed?', '+renamed+' mapel ikut diganti namanya':'')+').'};
}
function apiDeleteMapel(p){
  var u = auth_(p); need_(u,'master');
  return lock_(function(){
    var km = read_('KelasMapel');
    for(var i=1;i<km.length;i++) if(String(km[i][2])===String(p.id))
      return {success:false, message:'Mapel masih dipakai di Pembagian Mapel. Hapus di sana dahulu.'};
    var nl = dataVals_('Nilai', taAktif_());
    for(i=1;i<nl.length;i++) if(String(nl[i][2])===String(p.id))
      return {success:false, message:'Mapel memiliki data nilai tahun aktif dan tidak dapat dihapus.'};
    var d = read_('Mapel');
    for(i=1;i<d.length;i++) if(String(d[i][0])===String(p.id)){
      audit_(u,'Master','Hapus Mapel',String(d[i][2]||''),snapRow_('Mapel',d,i),'','');
      delRow_('Mapel', i+1); log_(u,'Hapus Mapel',p.id);
      return {success:true, message:'Mapel dihapus.'};
    }
    return {success:false, message:'Mapel tidak ditemukan.'};
  });
}
function apiSaveKelasMapel(p){
  var u = auth_(p); need_(u,'master');
  return lock_(function(){
    var d = read_('KelasMapel');
    for(var i=1;i<d.length;i++)
      if(String(d[i][1])===String(p.kelasId) && String(d[i][2])===String(p.mapelId) && (!p.id || String(d[i][0])!==String(p.id)))
        return {success:false, message:'Mapel tersebut sudah ada di kelas ini.'};
    var row = [String(p.kelasId), String(p.mapelId), String(p.guruId||''), (p.kkm===''||p.kkm==null)?'':Number(p.kkm), Number(p.urutan)||0];
    if(p.id){
      for(i=1;i<d.length;i++) if(String(d[i][0])===String(p.id)){
        var oldKM=snapRow_('KelasMapel',d,i);
        setRange_('KelasMapel', i+1, 2, row);
        audit_(u,'Master','Edit Pembagian',p.id,oldKM,snapRow_('KelasMapel',read_('KelasMapel'),i),'');
        return {success:true, message:'Pembagian diperbarui.'};
      }
      return {success:false, message:'Data tidak ditemukan.'};
    }
    append_('KelasMapel',[nextId_('KelasMapel')].concat(row));
    return {success:true, message:'Pembagian mapel ditambahkan.'};
  });
}
function apiDeleteKelasMapel(p){
  var u = auth_(p); need_(u,'master');
  return lock_(function(){
    var d = read_('KelasMapel');
    for(var i=1;i<d.length;i++) if(String(d[i][0])===String(p.id)){
      audit_(u,'Master','Hapus Pembagian',p.id,snapRow_('KelasMapel',d,i),'','');
      delRow_('KelasMapel', i+1);
      return {success:true, message:'Pembagian mapel dihapus.'};
    }
    return {success:false, message:'Data tidak ditemukan.'};
  });
}
function apiDeleteAll(p){
  var u=auth_(p); need_(u,'users');
  var what=String(p.what||'');
  if(String(p.confirm||'')!=='HAPUS') return {success:false, message:'Ketik HAPUS pada kotak konfirmasi untuk melanjutkan.'};
  return lock_(function(){
    var n=0, i;
    if(what==='siswa'){
      /* [v4] snapshot ringkas sebelum hapus massal (maks 100 baris pertama) */
      var snapSw=read_('Siswa').slice(1,101).map(function(r){return String(r[1]||'')+' '+String(r[3]||'');});
      rewriteSheet_('Siswa', []);
      /* [FIX] read_(x[0]) → read_(x); TPNilai ditambahkan */
      ['Nilai','AbsensiRekap','RaporLain','Mutasi','USUM','PKNilai','SiswaTahun','TPNilai'].forEach(function(x){
        if(read_(x).length>1) rewriteSheet_(x, []);
      });
      audit_(u,'Sistem','Hapus Semua Siswa','Semua siswa',snapSw.join(' | ').slice(0,900),'','beserta seluruh data terkait — pulihkan lewat Backup');
      log_(u,'Hapus Semua Siswa','beserta seluruh data terkait');
      return {success:true, message:'Semua siswa beserta data nilainya telah dihapus.'};
    }
    if(what==='kelas'){
      var sw=read_('Siswa'), km=read_('KelasMapel'), kTerpakai={};
      for(i=1;i<sw.length;i++) if(String(sw[i][9])==='Aktif') kTerpakai[String(sw[i][4])]=1;
      for(i=1;i<km.length;i++) kTerpakai[String(km[i][1])]=1;
      var d=read_('Kelas'), keepK=[], skip=0;
      for(i=1;i<d.length;i++){ if(kTerpakai[String(d[i][0])]) skip++; else { keepK.push(d[i]); n++; } }
      if(skip) return {success:false, message:'Dibatalkan: masih ada '+skip+' kelas terpakai (punya siswa aktif atau pembagian mapel).'};
      rewriteSheet_('Kelas', keepK);
      log_(u,'Hapus Semua Kelas', n+' baris');
      return {success:true, message:n+' kelas dihapus.'};
    }
    if(what==='mapel'){
      var km2=read_('KelasMapel');
      if(km2.length>1) return {success:false, message:'Dibatalkan: masih ada Pembagian Mapel. Hapus semua pembagian dahulu.'};
      var m=read_('Mapel');
      n=m.length-1;
      rewriteSheet_('Mapel', []);
      log_(u,'Hapus Semua Mapel', n+' baris');
      return {success:true, message:'Semua mata pelajaran dihapus.'};
    }
    if(what==='pembagian'){
      var km3=read_('KelasMapel');
      n=km3.length-1;
      if(n>0) rewriteSheet_('KelasMapel', []);
      log_(u,'Hapus Semua Pembagian', n+' baris');
      return {success:true, message:n+' baris pembagian mapel dihapus.'};
    }
    if(what==='users'){
      var us=read_('Users'), keepU=[], nKeep=0;
      for(var q=1;q<us.length;q++){
        var role=String(us[q][4]||'');
        if(String(us[q][0])===String(u.id)||role==='Admin'){ keepU.push(us[q]); nKeep++; }
      }
      n=us.length-1-nKeep;
      if(n<=0) return {success:false, message:'Tidak ada pengguna non-admin untuk dihapus.'};
      rewriteSheet_('Users', keepU);
      log_(u,'Hapus Pengguna Non-Admin', n+' akun');
      return {success:true, message:n+' pengguna dihapus. Akun Admin dipertahankan.'};
    }
    return {success:false, message:'Jenis hapus tidak dikenal.'};
  });
}
function apiUrutMapel(p){
  var u=auth_(p); need_(u,'master');
  return lock_(function(){
    var arr=p.urutan||[], mapU={};
    arr.forEach(function(x){ mapU[String(x.id)]=Number(x.urutan)||0; });
    var d=read_('Mapel'), colVals=[];
    for(var i=1;i<d.length;i++){ var nv=mapU[String(d[i][0])]; colVals.push([nv!==undefined?nv:d[i][5]]); }
    if(colVals.length) sheet_('Mapel').getRange(2,6,colVals.length,1).setValues(colVals);
    inv_('Mapel');
    var km=read_('KelasMapel'), colKm=[];
    for(i=1;i<km.length;i++){ var u2=mapU[String(km[i][2])]; colKm.push([u2!==undefined?u2:km[i][5]]); }
    if(colKm.length) sheet_('KelasMapel').getRange(2,6,colKm.length,1).setValues(colKm);
    inv_('KelasMapel');
    SpreadsheetApp.flush();
    log_(u,'Urut Mapel', arr.length+' baris (sinkron KelasMapel)');
    return {success:true, message:'Urutan tersimpan & disinkronkan ke Pembagian Mapel semua kelas.'};
  });
}
function apiUrutKM(p){
  var u=auth_(p); need_(u,'master');
  return lock_(function(){
    var arr=p.urutan||[], mapU={};
    arr.forEach(function(x){ mapU[String(x.id)]=Number(x.urutan)||0; });
    var d=read_('KelasMapel'), colVals=[];
    for(var i=1;i<d.length;i++){ var nv=mapU[String(d[i][0])]; colVals.push([nv!==undefined?nv:d[i][5]]); }
    if(colVals.length) sheet_('KelasMapel').getRange(2,6,colVals.length,1).setValues(colVals);
    inv_('KelasMapel');
    SpreadsheetApp.flush();
    log_(u,'Urut Pembagian', arr.length+' baris');
    return {success:true, message:'Urutan pembagian mapel tersimpan.'};
  });
}
/* ================= SISWA ================= */
function apiSaveSiswa(p){
  var u = auth_(p); need_(u,'siswaW');
  return lock_(function(){
    var row = [String(p.nis||''), String(p.nisn||''), String(p.nama||'').trim(), String(p.kelasId||''), String(p.jk||'L'),
               String(p.alamat||''), String(p.ortuNama||''), String(p.ortuHp||''), String(p.status||'Aktif'), String(p.tahunMasuk||''), ''];
    if(!row[2]) return {success:false, message:'Nama siswa wajib diisi.'};
    var d = read_('Siswa');
    if(p.id){
      for(var i=1;i<d.length;i++) if(String(d[i][0])===String(p.id)){
        var oldS=snapRow_('Siswa',d,i);
        setRange_('Siswa', i+1, 2, row);
        audit_(u,'Master','Edit Siswa',row[2],oldS,snapRow_('Siswa',read_('Siswa'),i),'');
        log_(u,'Edit Siswa',row[2]);
        return {success:true, message:'Data siswa diperbarui.'};
      }
      return {success:false, message:'Siswa tidak ditemukan.'};
    }
    append_('Siswa',[nextId_('Siswa')].concat(row));
    log_(u,'Tambah Siswa',row[2]);
    return {success:true, message:'Siswa ditambahkan.'};
  });
}
function apiDeleteSiswa(p){
  var u = auth_(p); need_(u,'siswaW');
  return lock_(function(){
    var d = read_('Siswa'), row = -1, nama = '';
    for(var i=1;i<d.length;i++) if(String(d[i][0])===String(p.id)){ row = i+1; nama = String(d[i][3]); break; }
    if(row<0) return {success:false, message:'Siswa tidak ditemukan.'};
    var snap=snapRow_('Siswa',d,row-1), hitung={};
    [['Nilai',1],['TPNilai',1],['AbsensiRekap',1],['RaporLain',1],['Mutasi',1],['USUM',1],['PKNilai',1],['SiswaTahun',1]].forEach(function(x){
      var dx = read_(x[0]), c=0;
      for(i=dx.length-1;i>=1;i--) if(String(dx[i][x[1]])===String(p.id)){ c++; delRow_(x[0], i+1); }
      hitung[x[0]]=c;
    });
    /* [v4.3-fix] baris siswa itu sendiri kini ikut dihapus (sebelumnya hanya data terkait) */
    delRow_('Siswa', row);
    audit_(u,'Master','Hapus Siswa',(String(snap.NIS||'')+' · '+nama),snap,'',JSON.stringify(hitung));
    log_(u,'Hapus Siswa',nama);
    return {success:true, message:'Siswa dan data nilainya dihapus.'};
  });
}
function apiImportSiswa(p){
  var u = auth_(p); need_(u,'siswaW');
  return lock_(function(){
    var d = read_('Siswa'), nisSet = {};
    for(var i=1;i<d.length;i++) if(d[i][1]) nisSet[String(d[i][1])]=1;
    var id = nextId_('Siswa'), batch = [], skip = 0;
    (p.items||[]).forEach(function(it){
      if(!it.nama) return;
      if(it.nis && nisSet[String(it.nis)]){ skip++; return; }
      if(it.nis) nisSet[String(it.nis)]=1;
      batch.push([id++, String(it.nis||''), String(it.nisn||''), String(it.nama), String(it.kelasId||p.kelasId||''),
        String(it.jk||'L'), String(it.alamat||''), String(it.ortuNama||''), String(it.ortuHp||''), 'Aktif', String(p.tahunMasuk||''), '']);
    });
    appendMany_('Siswa', batch);
    log_(u,'Import Siswa', batch.length+' baris');
    return {success:true, message:batch.length+' siswa diimpor'+(skip?', '+skip+' dilewati (NIS duplikat)':'')+'.'};
  });
}

/* ================= NILAI ================= */
function apiGetNilai(p){
  var u=auth_(p);
  var ta=String(p.ta||taAktif_()), sem=String(p.semester||semAktif_()), kelasId=String(p.kelasId||''), L=lookups_();
  if(!canViewClass_(u,kelasId,ta,L)) return {success:false,message:'Anda tidak memiliki akses ke nilai kelas ini.'};
  /* [FIX] Guru & Wali Kelas yang mengampu hanya bisa lihat mapel yang diampunya */
  if((u.role==='Guru'||u.role==='Wali Kelas') && !ampuCek_(u,p.kelasId,p.mapelId))
    return {success:false, message:'Anda tidak mengampu mapel ini di kelas ini.'};
  var out = [], d = dataVals_('Nilai', ta);
  for(var i=1;i<d.length;i++){
    var r = d[i];
    if(String(r[3])!==String(p.kelasId) || String(r[2])!==String(p.mapelId) || String(r[4])!==sem || String(r[5])!==ta) continue;
    out.push({siswaId:String(r[1]), harian:r[6], pts:r[7], pas:r[8], akhir:r[9], predikat:String(r[10]||''), deskripsi:String(r[11]||'')});
  }
  return {success:true, nilai:out, ta:ta, sem:sem, kkm:kkmFor_(L, p.kelasId, p.mapelId)};
}
function apiSaveNilai(p){
  var u = auth_(p); need_(u,'nilaiW');
  var ta = String(p.ta||taAktif_()), sem = String(p.semester||semAktif_());
  if(!canWriteTa_(u,ta)) return {success:false, message:'Tahun ajaran terarsip hanya dapat dibaca. Input historis hanya untuk Admin/Waka Kurikulum pada tahun yang belum diarsip.'};
  var L0 = lookups_();
  if(u.role==='Guru'||u.role==='Wali Kelas'){ if(!ampuCek_(u,p.kelasId,p.mapelId)) return {success:false, message:'Anda tidak mengampu mapel ini.'}; }
  var KKM = kkmFor_(L0, p.kelasId, p.mapelId);
  var TPL = tpListOf_(p.kelasId, p.mapelId, sem, ta);
  return lock_(function(){
    var d = read_('Nilai'), now = now_(), nid = nextId_('Nilai'), i;
    var idx = {};
    var fillBefore=0, rosterN=0;
    try{ rosterN=rosterLite_(String(p.kelasId),ta).length; }catch(e){ rosterN=0; }
    for(i=1;i<d.length;i++){
      var rr=d[i];
      if(String(rr[3])===String(p.kelasId)&&String(rr[2])===String(p.mapelId)&&String(rr[4])===sem&&String(rr[5])===ta&&(Number(rr[9])||0)>0) fillBefore++;
      idx[String(rr[1])+'|'+String(rr[2])+'|'+String(rr[3])+'|'+String(rr[4])+'|'+String(rr[5])]=i;
    }
    var patch = {}, pending = [], upd = 0, clr = 0, seenItems={};
    var auditRows=[], filledNew=0, unFilled=0;
    var mpNama=(L0.mapel[String(p.mapelId)]||{}).nama||'-', klNama=(L0.kelas[String(p.kelasId)]||{}).nama||'-';
    (p.items||[]).forEach(function(it){
      var itemKey=String(it.siswaId)+'|'+String(p.mapelId)+'|'+String(p.kelasId)+'|'+sem+'|'+ta;
      if(seenItems[itemKey]) return; seenItems[itemKey]=1;
      var tv = it.tp||{}, de = String(it.deskripsi||'').trim(), sum=0, cnt=0;
      TPL.forEach(function(t){
        var raw=tv[t.id];
        if(raw===''||raw==null) return;
        var n=Number(String(raw).replace(',','.'));
        if(isNaN(n)) return;
        if(n<0)n=0; if(n>100)n=100;
        sum+=n; cnt++;
      });
      var key=String(it.siswaId)+'|'+String(p.mapelId)+'|'+String(p.kelasId)+'|'+sem+'|'+ta;
      var row=idx.hasOwnProperty(key)?idx[key]:-1;
      if(cnt===0 && de===''){
        /* [FIX] kosongkan semua TP = bersihkan nilai lama */
        if(row>0){
          var g0=u.id;
          if(u.role==='Admin'){ var pv0=String(d[row][12]||''); if(pv0) g0=pv0; }
          if((Number(d[row][9])||0)>0) unFilled++;
          var sw0=L0.siswa[String(it.siswaId)];
          auditRows.push({sw:sw0,aksi:'Hapus Nilai',seb:{Akhir:String(d[row][9]||''),Predikat:String(d[row][10]||''),Deskripsi:String(d[row][11]||'').slice(0,140)},ses:{}});
          patch[row]=[0,0,0,'','','',g0,now]; upd++; clr++;
        }
        return;
      }
      var na = cnt?Math.round(sum/cnt):0, pr = predikat_(na);
      if(!de) de = deskripsiTP_(TPL, tv, pr, KKM);
      if(row>0){
        var gid = u.id;
        if(u.role==='Admin'){ var prev=String(d[row][12]||''); if(prev) gid=prev; }
        var oldAkhir=Number(d[row][9])||0;
        if(na>0&&oldAkhir<=0) filledNew++;
        if((na>0?na:0)!==oldAkhir||String(d[row][10]||'')!==pr||String(d[row][11]||'')!==de){
          var swX=L0.siswa[String(it.siswaId)];
          auditRows.push({sw:swX,aksi:(oldAkhir>0?'Ubah Nilai':'Set Nilai'),
            seb:{Akhir:String(d[row][9]||''),Predikat:String(d[row][10]||''),Deskripsi:String(d[row][11]||'').slice(0,140)},
            ses:{Akhir:String(na),Predikat:pr,Deskripsi:String(de).slice(0,140)}});
        }
        patch[row]=[0,0,0,na,pr,de,gid,now]; upd++;
      }
      else {
        pending.push([nid++, String(it.siswaId), String(p.mapelId), String(p.kelasId), sem, ta, 0,0,0, na, pr, de, u.id, now]);
        if(na>0) filledNew++;
        var swN=L0.siswa[String(it.siswaId)];
        auditRows.push({sw:swN,aksi:'Set Nilai',seb:{},ses:{Akhir:String(na),Predikat:pr,Deskripsi:String(de).slice(0,140)}});
      }
    });
    if(upd) writeContiguousPatches_('Nilai',7,patch,8);
    appendMany_('Nilai', pending);
    SpreadsheetApp.flush();
    log_(u,'Simpan Nilai', p.kelasId+'/'+p.mapelId+' baru:'+pending.length+' upd:'+upd+' clr:'+clr);
    /* [v4] Audit nilai: siapa, kapan, sebelum → sesudah (maks 300 baris/simpan) */
    if(auditRows.length){
      var aRows=auditRows.slice(0,300), anid=nextId_('Audit'), aNow=now_(), aBatch=[];
      aRows.forEach(function(a){
        var tgt=(a.sw?(a.sw.nis+' · '+a.sw.nama):String(a.sw))+' — '+mpNama+' ('+klNama+' '+sem+')';
        aBatch.push([anid++, aNow, u.id, u.nama, u.role, 'Nilai', a.aksi, tgt, jsonShort_(a.seb), jsonShort_(a.ses), 'Kelas '+String(p.kelasId)+' · Mapel '+String(p.mapelId)]);
      });
      if(aBatch.length) appendMany_('Audit', aBatch);
    }
    /* [v4] Notifikasi wali kelas saat nilai masuk/lengkap */
    try{ notifNilaiMasuk_(u, L0, p.kelasId, p.mapelId, sem, ta, fillBefore+filledNew-unFilled, rosterN); }catch(e){}
    return {success:true, message:'Nilai tersimpan: '+pending.length+' baru, '+upd+' diperbarui'+(clr?', '+clr+' dibersihkan':'')+'.'};
  });
}

/* ================= ABSENSI (REKAP PER SEMESTER) ================= */
function apiGetAbsensi(p){
  var u=auth_(p);
  /* [FIX] Guru hanya input nilai, tidak mengisi absensi */
  if(u.role==='Guru') return {success:false,message:'Absensi hanya untuk Wali Kelas. Guru fokus menginput nilai mata pelajaran.'};
  var ta=String(p.ta||taAktif_()), sem=String(p.semester||semAktif_()), L=lookups_();
  if(!canViewClass_(u,p.kelasId,ta,L)) return {success:false,message:'Anda tidak memiliki akses ke data absensi kelas ini.'};
  var sis = rosterOf_(L, String(p.kelasId), ta).map(function(r2){ return {id:r2.id, nama:r2.nama}; });
  var map = {}, d = dataVals_('AbsensiRekap', ta);
  for(var i=1;i<d.length;i++){
    var r = d[i];
    if(String(r[2])!==String(p.kelasId) || String(r[3])!==sem || String(r[4])!==ta) continue;
    map[String(r[1])] = {hadir:r[5], sakit:r[6], izin:r[7], alpa:r[8], catatan:String(r[9]||'')};
  }
  var items = sis.map(function(x){
    var m = map[x.id]||{};
    return {siswaId:x.id, nama:x.nama, has:!!map[x.id], hadir:m.hadir==null?'':m.hadir, sakit:m.sakit==null?'':m.sakit, izin:m.izin==null?'':m.izin, alpa:m.alpa==null?'':m.alpa, catatan:m.catatan||''};
  });
  var editable = canW_(u,'absensiW') && (u.role!=='Wali Kelas' || (String(waliOf_(u.id))===String(p.kelasId)&&ta===taAktif_())) && canWriteTa_(u,ta);
  return {success:true, items:items, editable:editable};
}
function apiSaveAbsensi(p){
  var u = auth_(p); need_(u,'absensiW');
  /* [FIX] Guru hanya input nilai, tidak mengisi absensi */
  if(u.role==='Guru') return {success:false, message:'Guru tidak dapat mengisi absensi. Absensi diisi oleh Wali Kelas.'};
  if(u.role==='Wali Kelas' && String(waliOf_(u.id))!==String(p.kelasId)) return {success:false, message:'Ini bukan kelas perwalian Anda.'};
  var ta = String(p.ta||taAktif_()), sem = String(p.semester||semAktif_());
  if(ta !== taAktif_()) return {success:false, message:'Tahun ajaran terarsip hanya dapat dibaca.'};
  return lock_(function(){
    var d = read_('AbsensiRekap'), now = now_(), nid = nextId_('AbsensiRekap'), i;
    var idx = {};
    for(i=1;i<d.length;i++) idx[String(d[i][1])+'|'+sem+'|'+ta]=i;
    var patch={}, pending=[], upd=0, skip=0, seen={};
    (p.items||[]).forEach(function(it){
      var dedupeKey=String(it.siswaId)+'|'+sem+'|'+ta; if(seen[dedupeKey]) return; seen[dedupeKey]=1;
      var H=Number(it.hadir)||0, S=Number(it.sakit)||0, I=Number(it.izin)||0, A=Number(it.alpa)||0;
      var ct=String(it.catatan||'');
      var aKey=String(it.siswaId)+'|'+sem+'|'+ta;
      var row=idx.hasOwnProperty(aKey)?idx[aKey]:-1;
      if(H===0&&S===0&&I===0&&A===0&&ct===''&&row<0){ skip++; return; } /* [FIX] jangan buat baris kosong */
      if(row>0){ patch[row]=[String(p.kelasId),sem,ta,H,S,I,A,ct,u.id,now]; upd++; }
      else pending.push([nid++,String(it.siswaId),String(p.kelasId),sem,ta,H,S,I,A,ct,u.id,now]);
    });
    if(upd) writeContiguousPatches_('AbsensiRekap',3,patch,10);
    appendMany_('AbsensiRekap', pending);
    log_(u,'Simpan Absensi', p.kelasId+' '+sem+' baru:'+pending.length+' upd:'+upd);
    return {success:true, message:'Rekap absensi tersimpan ('+pending.length+' baru, '+upd+' diperbarui'+(skip?', '+skip+' kosong dilewati':'')+').'};
  });
}

/* ================= KELENGKAPAN RAPOR ================= */
function apiGetRaporLain(p){
  var u=auth_(p);
  var ta=String(p.ta||taAktif_()), sem=String(p.semester||semAktif_()), L=lookups_(), out={}, d=dataVals_('RaporLain',ta);
  if(p.kelasId && !canViewClass_(u,p.kelasId,ta,L)) return {success:false,message:'Anda tidak memiliki akses ke data rapor kelas ini.'};
  for(var i=1;i<d.length;i++){
    var r = d[i];
    if(String(r[2])!==sem || String(r[3])!==ta || String(r[4])!==String(p.kategori)) continue;
    var sid = String(r[1]), sw = L.siswa[sid];
    if(!sw || !canViewStudent_(u,sid,ta,L)) continue;
    if(p.kelasId && String(kelasOf_(sid,ta)||sw.kelas)!==String(p.kelasId)) continue;
    if(!out[sid]) out[sid] = [];
    out[sid].push({nama:String(r[5]||''), nilai:String(r[6]||''), ket:String(r[7]||'')});
  }
  return {success:true, items:out};
}
function apiSaveRaporLain(p){
  var u = auth_(p); need_(u,'raporW');
  var ta = String(p.ta||taAktif_()), sem = String(p.semester||semAktif_());
  if(ta !== taAktif_()) return {success:false, message:'Tahun ajaran terarsip hanya dapat dibaca.'};
  if(u.role==='Wali Kelas'){
    var sw = lookups_().siswa[String(p.siswaId)];
    if(!sw || String(sw.kelas)!==String(waliOf_(u.id))) return {success:false, message:'Siswa di luar kelas perwalian Anda.'};
  }
  return lock_(function(){
    var d = read_('RaporLain'), keep=[];
    for(var i=1;i<d.length;i++){
      var r = d[i];
      if(String(r[1])===String(p.siswaId)&&String(r[2])===sem&&String(r[3])===ta&&String(r[4])===String(p.kategori)) continue;
      keep.push(r);
    }
    var nid = nextId_('RaporLain');
    (p.items||[]).forEach(function(it){
      keep.push([nid++, String(p.siswaId), sem, ta, String(p.kategori), String(it.nama||''), String(it.nilai||''), String(it.ket||''), u.id]);
    });
    rewriteSheet_('RaporLain', keep);
    log_(u,'Simpan RaporLain', p.kategori+' / '+p.siswaId);
    return {success:true, message:'Data rapor tersimpan.'};
  });
}
function apiSaveRaporLainMulti(p){
  var u=auth_(p); need_(u,'raporW');
  var ta=String(p.ta||taAktif_()), sem=String(p.semester||semAktif_());
  if(ta!==taAktif_()) return {success:false,message:'Tahun ajaran terarsip hanya dapat dibaca.'};
  var kelasId=String(p.kelasId||'');
  if(u.role==='Wali Kelas'&&String(waliOf_(u.id))!==kelasId) return {success:false,message:'Bukan kelas perwalian Anda.'};
  return lock_(function(){
    var d=read_('RaporLain'), delSet={};
    Object.keys(p.data||{}).forEach(function(sid){ delSet[String(sid)]=1; });
    var keep=[];
    for(var i=1;i<d.length;i++){
      var r=d[i];
      if(String(r[4])===String(p.kategori)&&String(r[2])===sem&&String(r[3])===ta&&delSet[String(r[1])]) continue;
      keep.push(r);
    }
    var nid=nextId_('RaporLain'), n=0, maxLen=0;
    Object.keys(p.data||{}).forEach(function(sid){
      var arr=p.data[sid]||[];
      if(arr.length>maxLen) maxLen=arr.length;
      arr.forEach(function(it){
        var nm=String(it.nama||''), nv=String(it.nilai==null?'':it.nilai), nk=String(it.ket||'');
        if(!nm&&!nv&&!nk) return;
        keep.push([nid++, String(sid), sem, ta, String(p.kategori), nm, nv, nk, u.id]); n++;
      });
    });
    rewriteSheet_('RaporLain', keep);
    var curSlot=Number(cfg_('Slot_'+String(p.kategori)))||Number(cfg_('SlotKegiatan'))||3;
    if(maxLen>curSlot && maxLen<=12){ setCfg_('Slot_'+String(p.kategori),maxLen); }
    SpreadsheetApp.flush();
    log_(u,'Simpan RaporLain Multi', p.kategori+' kelas '+kelasId+' ('+n+' item)');
    return {success:true, message:'Data tersimpan ('+n+' item).'+(maxLen>curSlot?' Slot kegiatan otomatis naik ke '+maxLen+'.':'')};
  });
}
function apiSetSlot(p){
  var u=auth_(p); need_(u,'raporW');
  var n=Number(p.slot);
  if(isNaN(n)) return {success:false,message:'Nilai slot tidak valid.'};
  n=Math.min(12,Math.max(1,Math.round(n)));
  var kat=String(p.kat||'');
  if(kat){
    var OK=['ekskul','prestasi'];
    if(OK.indexOf(kat)<0) return {success:false,message:'Slot hanya untuk Ekstrakurikuler/Prestasi. Program Khas memakai aspek yang diatur Admin.'};
    setCfg_('Slot_'+kat,n);
  } else {
    setCfg_('SlotKegiatan',n);
  }
  log_(u,'Set Slot',(kat||'umum')+':'+n);
  return {success:true,message:'Slot '+kat+' sekarang: '+n};
}
/* ================= RAPOR ================= */
function buildRaporBatchCtx_(kelasId, sem, ta){
  var L=lookups_(), K=L.kelas[String(kelasId)]||{};
  var kmByClass={};
  L.kelasMapel.forEach(function(k){var cid=String(k.kelasId);if(!kmByClass[cid])kmByClass[cid]=[];kmByClass[cid].push(k);});
  Object.keys(kmByClass).forEach(function(cid){kmByClass[cid].sort(function(a,b){return (a.urutan-b.urutan)||String(a.id).localeCompare(String(b.id));});});
  var ctx={nilaiBySid:{},sumBySid:{},cntBySid:{},absBySid:{},lainBySid:{},pkBySid:{},status:null,kmByClass:kmByClass,rankBySid:{},totalStats:0,
    struktur:parseStruktur_(),config:configMap_(),kepsek:kepsekInfo_(),tingkat:String(K.tingkat||'')};
  var d=dataVals_('Nilai',ta),i,r,sid;
  for(i=1;i<d.length;i++){
    r=d[i]; if(String(r[3])!==String(kelasId)||String(r[4])!==String(sem)||String(r[5])!==String(ta)) continue;
    sid=String(r[1]);
    if(!ctx.nilaiBySid[sid]) ctx.nilaiBySid[sid]={};
    ctx.nilaiBySid[sid][String(r[2])] = {harian:r[6],pts:r[7],pas:r[8],akhir:r[9],predikat:String(r[10]||''),deskripsi:String(r[11]||'')};
    var vv=Number(r[9])||0; if(vv>0){ctx.sumBySid[sid]=(ctx.sumBySid[sid]||0)+vv;ctx.cntBySid[sid]=(ctx.cntBySid[sid]||0)+1;}
  }
  var avgList=[];
  Object.keys(ctx.sumBySid).forEach(function(id){avgList.push(ctx.sumBySid[id]/ctx.cntBySid[id]);});
  avgList.sort(function(a,b){return b-a;});ctx.totalStats=avgList.length;
  Object.keys(ctx.sumBySid).forEach(function(id){
    var avg=Math.round(ctx.sumBySid[id]/ctx.cntBySid[id]),rank=0;
    if(avg>0){var lo=0,hi=avgList.length;while(lo<hi){var mid=(lo+hi)>>1;if(avgList[mid]>avg)lo=mid+1;else hi=mid;}rank=lo+1;}
    ctx.rankBySid[id]=rank;
  });
  d=dataVals_('AbsensiRekap',ta);
  for(i=1;i<d.length;i++){r=d[i];if(String(r[2])===String(kelasId)&&String(r[3])===String(sem)&&String(r[4])===String(ta))ctx.absBySid[String(r[1])]={hadir:r[5],sakit:r[6],izin:r[7],alpa:r[8]};}
  d=dataVals_('RaporLain',ta);
  for(i=1;i<d.length;i++){r=d[i];if(String(r[2])!==String(sem)||String(r[3])!==String(ta))continue;sid=String(r[1]);if(!ctx.lainBySid[sid])ctx.lainBySid[sid]=[];ctx.lainBySid[sid].push(r);}
  d=dataVals_('PKNilai',ta);
  for(i=1;i<d.length;i++){r=d[i];if(String(r[2])!==String(kelasId)||String(r[3])!==String(sem)||String(r[4])!==String(ta))continue;sid=String(r[1]);if(!ctx.pkBySid[sid])ctx.pkBySid[sid]={};ctx.pkBySid[sid][String(r[6])]=String(r[7]||'');}
  d=read_('RaporStatus');
  for(i=1;i<d.length;i++)if(String(d[i][1])===String(kelasId)&&String(d[i][2])===String(sem)&&String(d[i][3])===String(ta)){ctx.status={status:String(d[i][4]),tglWali:String(d[i][6]||''),tglKepsek:String(d[i][8]||'')};break;}
  return ctx;
}
function buildRapor_(sid, sem, ta, batchCtx){
  var L = lookups_(); sid = String(sid);
  var sw = L.siswa[sid];
  if(!sw) return {success:false, message:'Siswa tidak ditemukan.'};
  var kelasId = kelasOf_(sid, ta) || String(sw.kelas), K = L.kelas[kelasId]||{}, i;
  var detail = {nis:sw.nis, nisn:sw.nisn, nama:sw.nama, jk:sw.jk, alamat:sw.alamat, ortuNama:sw.ortuNama, foto:sw.foto};
  var raw = {}, nd = null;
  if(batchCtx) raw=batchCtx.nilaiBySid[sid]||{};
  else {
    nd=dataVals_('Nilai',ta);
    for(i=1;i<nd.length;i++){
      var r=nd[i];
      if(String(r[1])===sid&&String(r[4])===String(sem)&&String(r[5])===String(ta))
        raw[String(r[2])]={harian:r[6],pts:r[7],pas:r[8],akhir:r[9],predikat:String(r[10]||''),deskripsi:String(r[11]||'')};
    }
  }
  var km=batchCtx?(batchCtx.kmByClass[kelasId]||[]):L.kelasMapel.filter(function(k){return String(k.kelasId)===kelasId;})
    .sort(function(a,b){return (a.urutan-b.urutan)||String(a.id).localeCompare(String(b.id));});
  var nilai = km.map(function(k){
    var M = L.mapel[k.mapelId]||{}, f = raw[k.mapelId]||{};
    return {mapelId:String(k.mapelId), nama:M.nama||'-', kelompok:M.kelompok||'Umum', kkm:(k.kkm!==''&&k.kkm!=null)?k.kkm:(M.kkm||70),
      akhir:f.akhir==null?'':f.akhir, predikat:f.predikat||'', deskripsi:f.deskripsi||''};
  });
  var sums={},cnts={};
  if(batchCtx){sums=batchCtx.sumBySid;cnts=batchCtx.cntBySid;}
  else {
    sums={};cnts={};
    for(i=1;i<nd.length;i++){
      var rn=nd[i];
      if(String(rn[3])!==kelasId||String(rn[4])!==String(sem)||String(rn[5])!==String(ta))continue;
      var vv=Number(rn[9])||0;if(vv<=0)continue;
      var sId=String(rn[1]);sums[sId]=(sums[sId]||0)+vv;cnts[sId]=(cnts[sId]||0)+1;
    }
  }
  var mySum=sums[sid]||0,myCnt=cnts[sid]||0;
  var myAvg=myCnt?Math.round(mySum/myCnt):0;
  var rank=batchCtx?(batchCtx.rankBySid[sid]||0):0;
  if(!batchCtx&&myAvg>0){rank=1;Object.keys(sums).forEach(function(s2){if(s2===String(sid))return;if(sums[s2]/cnts[s2]>myAvg)rank++;});}
  var nilaiStats={jumlah:Math.round(mySum),rata:myAvg,rank:rank,total:batchCtx?batchCtx.totalStats:Object.keys(sums).length};
  var hadir = {hadir:'',sakit:'',izin:'',alpa:''};
  if(batchCtx) hadir=batchCtx.absBySid[sid]||hadir;
  else {
    var ad=dataVals_('AbsensiRekap',ta);
    for(i=1;i<ad.length;i++){var a=ad[i];if(String(a[1])===sid&&String(a[3])===String(sem)&&String(a[4])===String(ta)){hadir={hadir:a[5],sakit:a[6],izin:a[7],alpa:a[8]};break;}}
  }
  var lain = {ekskul:[], prestasi:[], programkhas:[], kepribadian:[], catatanWali:'', keputusan:'', custom:{}};
  var ld = batchCtx ? (batchCtx.lainBySid[sid]||[]) : dataVals_('RaporLain',ta);
  for(i=0;i<ld.length;i++){
    var x=ld[i];
    if(!batchCtx && (String(x[1])!==sid||String(x[2])!==String(sem)||String(x[3])!==String(ta))) continue;
    var kat = String(x[4]), item = {nama:String(x[5]||''), nilai:String(x[6]||''), ket:String(x[7]||'')};
    if(kat==='ekskul') lain.ekskul.push(item);
    else if(kat==='prestasi') lain.prestasi.push(item);
    else if(kat==='programkhas') lain.programkhas.push(item);
    else if(kat==='kepribadian') lain.kepribadian.push(item);
    else if(kat==='catatanWali') lain.catatanWali = item.nilai;
    else if(kat==='keputusan') lain.keputusan = item.nilai;
    else { if(!lain.custom[kat]) lain.custom[kat]=[]; lain.custom[kat].push(item); }
  }
  /* --- PROGRAM KHAS (aspek permanen + target & deskripsi otomatis) --- */
  var pkNMap={};
  if(batchCtx) pkNMap=batchCtx.pkBySid[sid]||{};
  else {
    var pknd=dataVals_('PKNilai',ta);
    for(i=1;i<pknd.length;i++){var py=pknd[i];if(String(py[1])!==sid||String(py[3])!==String(sem)||String(py[4])!==String(ta))continue;pkNMap[String(py[6])]=String(py[7]||'');}
  }
  var pkRows=[];
  PK_PROGRAMS.forEach(function(pr){
    if(!(batchCtx?pkAktifForTingkat_(pr.kode,batchCtx.tingkat,sem,ta):pkAktif_(pr.kode,kelasId,sem,ta))) return;
    var sm=pkSummary_(pr.aspek, pkNMap);
    pkRows.push({kode:pr.kode, nama:pr.nama, aspek:pr.aspek, nilai:pkNMap, target:sm.target, deskripsi:sm.deskripsi});
  });
  var status='Draft',tglWali='',tglKepsek='';
  if(batchCtx&&batchCtx.status){status=batchCtx.status.status;tglWali=batchCtx.status.tglWali;tglKepsek=batchCtx.status.tglKepsek;}
  else {var rs=read_('RaporStatus');for(i=1;i<rs.length;i++)if(String(rs[i][1])===kelasId&&String(rs[i][2])===String(sem)&&String(rs[i][3])===String(ta)){status=String(rs[i][4]);tglWali=String(rs[i][6]||'');tglKepsek=String(rs[i][8]||'');break;}}
  var struktur=batchCtx?batchCtx.struktur:parseStruktur_();
  var config=batchCtx?batchCtx.config:configMap_();
  var kp=batchCtx?batchCtx.kepsek:kepsekInfo_();
  /* [FIX] Titimangsa rapor semester genap kelas akhir = tanggal pembagian ijazah */
  var tingkatAkhir = tingkatAkhirOf_(config);
  var isKelasAkhir = String(K.tingkat||'')===String(tingkatAkhir);
  var titimangsaRaw = config['TglRapor'+String(sem)]||'';
  if(String(sem)==='Genap' && isKelasAkhir && String(config['TglIjazah']||'')){
    titimangsaRaw = config['TglIjazah'];
  }
  return {success:true, rapor:{siswa:detail, siswaId:sid, kelasId:kelasId, kelasNama:K.nama||'-', tingkat:K.tingkat||'',
    verify:verifyInfo_(sid,String(sem),String(ta),config),
    waliId:K.wali||'', waliNama:(L.userMap[K.wali]||{}).nama||'-', waliTtd:(L.userMap[K.wali]||{}).ttd||'',
    kepsekNama:kp.nama, kepsekNip:kp.nip, kepsekTtd:kp.ttd,
    tempat:String(config['TempatRapor']||''), titimangsa:fmtTanggal_(titimangsaRaw),
    isKelasAkhir:isKelasAkhir,
    semester:String(sem), ta:String(ta), nilai:nilai, nilaiStats:nilaiStats, hadir:hadir,
    ekskul:lain.ekskul, prestasi:lain.prestasi, programkhas:lain.programkhas, kepribadian:lain.kepribadian,
    pk:pkRows,
    catatanWali:lain.catatanWali, keputusan:lain.keputusan, custom:lain.custom,
    status:status, tglWali:tglWali, tglKepsek:tglKepsek, struktur:struktur, config:config}};
}
/* [FIX] Tentukan tingkat kelas akhir berdasarkan Konfigurasi atau jenjang */
function tingkatAkhirOf_(config){
  config = config || configMap_();
  var t = String(config['TingkatAkhir']||'').trim();
  if(t) return t;
  var j = String(config['Jenjang']||'sma').toLowerCase();
  if(j==='mts'||j==='smp') return '9';
  if(j==='mi'||j==='sd') return '6';
  return '12';
}
function apiGetRapor(p){
  var u=auth_(p), ta=String(p.ta||taAktif_()), L=lookups_();
  if(!canViewStudent_(u,p.siswaId,ta,L))
    return {success:false,message:'Anda tidak memiliki akses untuk melihat rapor siswa ini.'};
  return buildRapor_(p.siswaId,String(p.semester||semAktif_()),ta);
}
function apiGetClassRapor(p){
  var u=auth_(p), L=lookups_(), ta=String(p.ta||taAktif_()), sem=String(p.semester||semAktif_());
  if(!canViewClass_(u,p.kelasId,ta,L)) return {success:false,message:'Anda tidak memiliki akses ke rapor kelas ini.'};
  var ids = rosterOf_(L, String(p.kelasId), ta).map(function(r2){ return r2.id; });
  var out = [], batchCtx=buildRaporBatchCtx_(String(p.kelasId),sem,ta);
  ids.forEach(function(id){ var r=buildRapor_(id,sem,ta,batchCtx); if(r.success) out.push(r.rapor); });
  return {success:true, rapor:out};
}
function apiSetRaporStatus(p){
  var u = auth_(p);
  var ta = String(p.ta||taAktif_()), sem = String(p.semester), st = String(p.status), kelasId = String(p.kelasId);
  if(!canWriteTa_(u,ta)) return {success:false, message:'Hanya tahun ajaran aktif (atau tahun historis belum diarsip, oleh Admin/Waka) yang dapat diubah statusnya.'};
  var curSt = '', rs0 = read_('RaporStatus');
  for(var j=1;j<rs0.length;j++)
    if(String(rs0[j][1])===kelasId && String(rs0[j][2])===sem && String(rs0[j][3])===ta){ curSt=String(rs0[j][4]); break; }
  if(st==='Final' || st==='Draft'){
    if(st==='Draft' && curSt==='Validated'){
      need_(u,'validate');
    } else {
      need_(u,'raporW');
      if(u.role==='Wali Kelas' && String(waliOf_(u.id))!==kelasId) return {success:false, message:'Bukan kelas perwalian Anda.'};
    }
  } else if(st==='Validated'){ need_(u,'validate'); }
  else return {success:false, message:'Status tidak dikenal.'};

  return lock_(function(){
    var d = read_('RaporStatus'), row = -1, now = now_(), oldSt='';
    for(var i=1;i<d.length;i++) if(String(d[i][1])===kelasId && String(d[i][2])===sem && String(d[i][3])===ta){ row=i+1; break; }
    if(row<0){
      var id = nextId_('RaporStatus');
      if(st==='Final') append_('RaporStatus',[id,kelasId,sem,ta,'Final',u.id,now,'','']);
      else if(st==='Validated') append_('RaporStatus',[id,kelasId,sem,ta,'Validated','','',u.id,now]);
      else append_('RaporStatus',[id,kelasId,sem,ta,'Draft','','','','']);
    } else {
      var cur = d[row-1];
      oldSt=String(cur[4]||'');
      if(st==='Final') setRange_('RaporStatus', row, 5, ['Final',u.id,now,'','']);
      else if(st==='Validated') setRange_('RaporStatus', row, 5, ['Validated',String(cur[5]||''),String(cur[6]||''),u.id,now]);
      else setRange_('RaporStatus', row, 5, ['Draft','','','','']);
      audit_(u,'Rapor','Ubah Status Rapor',kelasId+' '+sem+' '+ta,oldSt,st,'');
    }
    /* [v4.4] notifikasi "rapor siap" ke orang tua saat kelas ditandai Final (sekali per transisi) */
    var nOrtu=0;
    if(st==='Final'&&oldSt!=='Final'){
      try{ nOrtu=notifRaporSiap_(kelasId,sem,ta); }catch(ne){ nOrtu=0; }
    }
    log_(u,'Status Rapor', kelasId+' '+sem+' → '+st+(nOrtu?' (notifikasi '+nOrtu+' orang tua)':''));
    return {success:true, message: (st==='Draft' ? 'Validasi dibatalkan — rapor kembali ke Draft.' : 'Status rapor kelas: '+st)+(nOrtu?' — '+nOrtu+' notifikasi orang tua terkirim.':'')};
  });
}
function apiGetLegger(p){
  var u = auth_(p);
  if(u.role==='Orang Tua' || u.role==='Siswa') return {success:false, message:'Tidak diizinkan.'};
  if(u.role==='Wali Kelas' && String(waliOf_(u.id))!==String(p.kelasId)) return {success:false, message:'Bukan kelas perwalian Anda.'};
  var ta = String(p.ta||taAktif_()), sem = String(p.semester||semAktif_());
  var L = lookups_();
  var km = L.kelasMapel.filter(function(k){ return String(k.kelasId)===String(p.kelasId); })
    .sort(function(a,b){ return (a.urutan-b.urutan) || String(a.id).localeCompare(String(b.id)); });
  var cols = km.map(function(k){
    var M = L.mapel[k.mapelId]||{};
    return {mapelId:k.mapelId, nama:M.nama||'-', kkm:(k.kkm!==''&&k.kkm!=null)?k.kkm:(M.kkm||70)};
  });
  var sis = rosterOf_(L, String(p.kelasId), ta);
  var nm = {}, d = dataVals_('Nilai', ta);
  for(var i=1;i<d.length;i++){
    var r = d[i];
    if(String(r[3])!==String(p.kelasId) || String(r[4])!==sem || String(r[5])!==ta) continue;
    var nv = Number(r[9]);
    if(isNaN(nv) || nv<=0) continue;
    nm[String(r[1])+'|'+String(r[2])] = Math.round(nv);
  }
  var rowsOut = sis.map(function(x){
    var vals = cols.map(function(c){ return nm[x.id+'|'+c.mapelId]||0; });
    var filled = vals.filter(function(v){ return v>0; });
    var avg = filled.length ? Math.round(filled.reduce(function(a,b){return a+b;},0)/filled.length) : 0;
    return {id:x.id, nama:x.nama, nis:x.nis, vals:vals, avg:avg, rank:0};
  });
  rowsOut.filter(function(r){ return r.avg>0; }).sort(function(a,b){ return b.avg-a.avg; })
    .forEach(function(r,i){ r.rank = i+1; });
  return {success:true, cols:cols, rows:rowsOut, kelasNama:(L.kelas[String(p.kelasId)]||{}).nama||'-', ta:ta, sem:sem};
}

/* ================= KENAIKAN / ARSIP / SISTEM ================= */
function apiKenaikan(p){
  var u = auth_(p); need_(u,'kenaikan');
  return lock_(function(){
    var d = read_('Siswa'), n = 0, tahun = String(new Date().getFullYear());
    var p5={}, p10={}, p12={};
    for(var i=1;i<d.length;i++){
      if(String(d[i][4])!==String(p.kelasIdAsal) || String(d[i][9])!=='Aktif') continue;
      if(p.action==='promote' && p.kelasIdTujuan){ p5[i]=String(p.kelasIdTujuan); n++; }
      else if(p.action==='graduate'){ p10[i]='Lulus'; p12[i]=tahun; n++; }
    }
    function flush(col, patch){
      var ada=false; for(var k in patch){ada=true;break;}
      if(!ada) return;
      var out=[];
      for(var i=1;i<d.length;i++){ var v=patch[i]; out.push([v!==undefined?v:d[i][col-1]]); }
      sheet_('Siswa').getRange(2,col,out.length,1).setValues(out);
    }
    flush(5,p5); flush(10,p10); flush(12,p12);
    inv_('Siswa');
    log_(u,'Kenaikan/Kelulusan', p.action+' '+p.kelasIdAsal+' ('+n+')');
    return {success:true, message:n+' siswa diproses.'};
  });
}
function arsipInternal_(ta, u){
  var idx = read_('ArsipIndex');
  for(var i=1;i<idx.length;i++) if(String(idx[i][1])===String(ta)) return {success:false, message:'Tahun ajaran '+ta+' sudah pernah diarsipkan.'};
  var created = [], trimmed = {};
  TX_SHEETS.forEach(function(base){
    var nm = 'Arsip_'+base+'_'+sanTA_(ta);
    if(ss_().getSheetByName(nm)) return;
    var dst = ss_().insertSheet(nm), h = HEADERS[base];
    dst.getRange(1,1,1,h.length).setValues([h]).setFontWeight('bold');
    dst.setFrozenRows(1);
    var d = read_(base), taC = TA_COL[base], out = [];
    if(d.length>1){
      for(var i=1;i<d.length;i++) if(String(d[i][taC])===String(ta)) out.push(d[i]);
      if(out.length) dst.getRange(2,1,out.length,h.length).setValues(out);
    }
    created.push(nm);
    if(out.length) trimmed[base] = true;
  });
  var removed = 0;
  Object.keys(trimmed).forEach(function(base){
    var d = read_(base), taC = TA_COL[base], keep = [];
    for(var i=1;i<d.length;i++){
      if(String(d[i][taC])===String(ta)){ removed++; continue; }
      keep.push(d[i]);
    }
    rewriteSheet_(base, keep);
  });
  if(removed) SpreadsheetApp.flush();
  append_('ArsipIndex',[nextId_('ArsipIndex'), ta, now_(), u?u.nama:'Sistem', created.join(', ')]);
  log_(u,'Arsip',ta+(removed?(' — '+removed+' baris dipindah ke arsip'):''));
  return {success:true, message:'Arsip '+ta+' selesai ('+created.length+' sheet dibuat'+(removed?', '+removed+' baris lama dipindah — sheet utama kini ramping':'')+').'};
}
function apiArsipkan(p){
  var u=auth_(p); need_(u,'arsip');
  var ta=String(p.ta||taAktif_());
  var res=lock_(function(){ return arsipInternal_(ta,u); });
  if(res.success){
    if(p.naikkanTahun){
      try{ var ns=snapshotKelasTahun_(ta,u); if(ns) res.message+=' Kelas '+ns+' siswa TA '+ta+' disimpan historis.'; }catch(e){}
      setCfg_('TahunAktif',nextTA_(ta)); setCfg_('SemesterAktif','Ganjil');
      var n=copyTPtoYear_(ta, nextTA_(ta), u);
      res.message+=' Tahun aktif → '+nextTA_(ta)+' (Ganjil).'+(n?' '+n+' Tujuan Pembelajaran disalin otomatis ke tahun baru.':'');
    }
    try{
      var fA=subFolder_('ArsipFolderID','Arsip Rapor');
      var nm='E-Rapor TA '+ta+' — arsip '+now_().replace(/[: ]/g,'-');
      DriveApp.getFileById(ss_().getId()).makeCopy(nm,fA);
      res.message+=' Salinan spreadsheet disimpan ke folder Drive "Arsip Rapor".';
    }catch(e){ res.message+=' (Catatan: salinan Drive gagal: '+e.message+')'; }
  }
  return res;
}
function apiNaikkanTahun(p){
  var u = auth_(p); need_(u,'arsip');
  var cur = taAktif_(), idx = read_('ArsipIndex'), ada = false;
  for(var i=1;i<idx.length;i++) if(String(idx[i][1])===String(cur)) ada = true;
  if(!ada) return {success:false, message:'Arsipkan '+cur+' terlebih dahulu sebelum mengganti tahun aktif.'};
  var nx = nextTA_(cur);
  setCfg_('TahunAktif', nx); setCfg_('SemesterAktif','Ganjil');
  var n=copyTPtoYear_(cur, nx, u);
  log_(u,'Ganti Tahun',nx);
  return {success:true, message:'Tahun ajaran aktif sekarang: '+nx+' (Semester Ganjil).'+(n?' '+n+' Tujuan Pembelajaran disalin otomatis.':'')};
}
function apiSetupAutoArsip(p){
  var u = auth_(p); need_(u,'arsip');
  ScriptApp.getProjectTriggers().forEach(function(t){ if(t.getHandlerFunction()==='autoArsipTick_') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('autoArsipTick_').timeBased().everyDays(1).atHour(1).create();
  log_(u,'Trigger Arsip','dipasang');
  return {success:true, message:'Arsip otomatis aktif (diperiksa harian jam 01:00).'};
}
function autoArsipTick_(){
  try{
    lock_(function(){
      var exp = defaultTA_(), cur = taAktif_();
      if(cur !== exp){
        var r = arsipInternal_(cur, null);
        if(r.success){ setCfg_('TahunAktif', exp); setCfg_('SemesterAktif', 'Ganjil'); }
      }
    });
  }catch(e){ console.error(e); }
}
function apiBackup(p){
  var u = auth_(p); need_(u,'backup');
  var name = 'E-Rapor Backup '+sanTA_(taAktif_())+' '+now_().replace(/[: ]/g,'-');
  DriveApp.getFileById(ss_().getId()).makeCopy(name);
  log_(u,'Backup',name);
  return {success:true, message:'Backup dibuat di Google Drive: '+name};
}
function apiGetLog(p){
  var u = auth_(p); need_(u,'backup');
  var n = Math.min(100, Math.max(1, Number(p.limit)||10));
  var sh = ss_().getSheetByName('Log'), out = [];
  var total = sh ? sh.getLastRow() : 0;
  if(total > 1){
    var mulai = Math.max(2, total - n + 1);
    var jml   = total - mulai + 1;
    var d = sh.getRange(mulai, 1, jml, 6).getValues();
    for(var i=d.length-1;i>=0;i--)
      out.push({ts:String(d[i][0]), nama:String(d[i][2]), role:String(d[i][3]), aksi:String(d[i][4]), detail:String(d[i][5])});
  }
  return {success:true, log:out};
}
function apiClearLog(p){
  var u=auth_(p); need_(u,'backup');
  var keep=Math.max(0,Number(p.keepDays)||0);
  return lock_(function(){
    var d=read_('Log'), removed=0, keepRows=[];
    var batas='';
    if(keep>0){
      var b=new Date(Date.now()-keep*86400000);
      batas=Utilities.formatDate(b,Session.getScriptTimeZone(),'yyyy-MM-dd HH:mm');
    }
    for(var i=1;i<d.length;i++){
      var ts=String(d[i][0]||'');
      if(keep>0 && ts>=batas) keepRows.push(d[i]);
      else removed++;
    }
    if(removed){
      var sh=sheet_('Log');
      if(keepRows.length){
        rewriteSheet_('Log', keepRows);
      } else {
        if(sh.getLastRow()>1) sh.getRange(2,1,sh.getLastRow()-1,6).clearContent();
        inv_('Log');
      }
    }
    log_(u,'Hapus Log',removed+' entri dihapus'+(keep>0?' (menyisakan '+keep+' hari)':' (semua)'));
    return {success:true,message:removed+' entri log dihapus'+(keep>0?' — menyisakan '+keep+' hari terakhir.':' (semua).')};
  });
}
function cekTarget(){
  var s = ss_();
  Logger.log('Nama  : ' + s.getName());
  Logger.log('ID    : ' + s.getId());
  Logger.log('URL   : ' + s.getUrl());
  Logger.log('Sheet : ' + s.getSheets().map(function(x){return x.getName();}).join(', '));
}
/* ================= DRIVE FOLDER & UPLOAD FOTO ================= */
function dataRoot_(){
  var id=cfg_('RootFolderID');
  if(id){ try{ return DriveApp.getFolderById(id); }catch(e){} }
  var f, it;
  try{
    var parent=DriveApp.getFileById(ss_().getId()).getParents();
    if(parent.hasNext()){
      var pf=parent.next();
      it=pf.getFoldersByName('E-Rapor Data');
      f=it.hasNext()?it.next():pf.createFolder('E-Rapor Data');
    } else f=DriveApp.createFolder('E-Rapor Data');
  }catch(e){ f=DriveApp.createFolder('E-Rapor Data'); }
  setCfg_('RootFolderID',f.getId());
  return f;
}
function subFolder_(key,name){
  var id=cfg_(key);
  if(id){ try{ return DriveApp.getFolderById(id); }catch(e){} }
  var root=dataRoot_(), it=root.getFoldersByName(name);
  var f=it.hasNext()?it.next():root.createFolder(name);
  setCfg_(key,f.getId());
  return f;
}
function ensureHeader_(name){
  var s=sheet_(name), h=HEADERS[name], last=s.getLastColumn();
  if(last<h.length) s.getRange(1,last+1,1,h.length-last).setValues([h.slice(last)]).setFontWeight('bold');
}
function normNis_(v){ return String(v==null?'':v).trim().replace(/\.0+$/,''); }
function apiUploadImage(p){
  var u=auth_(p);
  var kind=String(p.kind||''), folder;
  if(kind==='logo'){ need_(u,'config'); folder=subFolder_('LogoFolderID','Logo'); }
  else if(kind==='logoprov'){ need_(u,'config'); folder=subFolder_('LogoFolderID','Logo'); }
  else if(kind==='kop'){ need_(u,'config'); folder=subFolder_('LogoFolderID','Logo'); ensureHeader_('Config'); }
  else if(kind==='siswa'){ need_(u,'siswaW'); folder=subFolder_('FSiswaFolderID','Foto Siswa'); ensureHeader_('Siswa'); }
  else if(kind==='guru'){
    if(u.role!=='Admin' && String(p.refId)!==String(u.id)) return {success:false,message:'Hanya Admin atau pemilik akun.'};
    folder=subFolder_('FGuruFolderID','Foto Guru'); ensureHeader_('Users');
  } else return {success:false,message:'Jenis unggahan tidak dikenal.'};
  if(!p.data) return {success:false,message:'Berkas kosong.'};
  var blob=Utilities.newBlob(Utilities.base64Decode(String(p.data)),String(p.mime||'image/png'),'foto_'+(p.refId||kind)+'_'+Date.now());
  var file=folder.createFile(blob);
  try{ file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); }catch(e){}
  var url='https://lh3.googleusercontent.com/d/'+file.getId()+'=w400';
  lock_(function(){
    if(kind==='logo'){ setCfg_('LogoID',file.getId()); setCfg_('LogoSekolah',url); }
    else if(kind==='logoprov'){ setCfg_('LogoProvID', file.getId()); }
    else if(kind==='kop'){ setCfg_('KopID', file.getId()); }
    else if(kind==='siswa'){
      var d=read_('Siswa');
      for(var i=1;i<d.length;i++) if(String(d[i][0])===String(p.refId)){ setRange_('Siswa',i+1,13,[file.getId()]); break; }
    } else {
      var du=read_('Users');
      for(var j=1;j<du.length;j++) if(String(du[j][0])===String(p.refId)){ setRange_('Users',j+1,8,[file.getId()]); break; }
    }
  });
  log_(u,'Upload Foto',kind+' '+(p.refId||''));
  return {success:true,fileId:file.getId(),url:url};
}
function apiUploadSiswaPhotos(p){
  var u=auth_(p); need_(u,'siswaW');
  var items=Array.isArray(p.items)?p.items:[];
  if(!items.length) return {success:false,message:'Tidak ada foto untuk diunggah.'};
  if(items.length>5) return {success:false,message:'Maksimal 5 foto per permintaan.'};
  var folder=subFolder_('FSiswaFolderID','Foto Siswa');
  var d=read_('Siswa'), rowById={};
  for(var i=1;i<d.length;i++) rowById[String(d[i][0])]=i+1;
  var uploaded=0,errors=[];
  items.forEach(function(it){
    try{
      var id=String(it.refId||''), row=rowById[id];
      if(!row){errors.push(String(it.name||id)+': siswa tidak ditemukan');return;}
      if(!it.data){errors.push(String(it.name||id)+': data foto kosong');return;}
      var mime=String(it.mime||'image/jpeg');
      if(['image/jpeg','image/png','image/webp'].indexOf(mime)<0){errors.push(String(it.name||id)+': format gambar tidak didukung');return;}
      var bytes=Utilities.base64Decode(String(it.data));
      if(bytes.length>900*1024){errors.push(String(it.name||id)+': ukuran setelah kompresi terlalu besar');return;}
      var blob=Utilities.newBlob(bytes,mime,'siswa_'+id+'_'+Date.now()+'.jpg');
      var file=folder.createFile(blob);
      try{file.setSharing(DriveApp.Access.ANYONE_WITH_LINK,DriveApp.Permission.VIEW);}catch(e){}
      setRange_('Siswa',row,13,[file.getId()]);uploaded++;
    }catch(e){errors.push(String(it.name||it.refId||'Foto')+': '+String(e.message||e));}
  });
  if(uploaded)log_(u,'Upload Foto Massal',uploaded+' foto siswa');
  return {success:uploaded>0,uploaded:uploaded,errors:errors,message:uploaded+' foto berhasil diunggah'+(errors.length?', '+errors.length+' gagal':'')+'.'};
}
function apiImportUsers(p){
  var u=auth_(p); need_(u,'users');
  return lock_(function(){
    var d=read_('Users'), emails={}, nisMap={}, sw=read_('Siswa'), i;
    for(i=1;i<d.length;i++) emails[String(d[i][2]).toLowerCase()]=1;
    for(i=1;i<sw.length;i++) nisMap[normNis_(sw[i][1])]=String(sw[i][0]);
    var ROLES=['Admin','Kepala Sekolah','Waka Kurikulum','Wali Kelas','Guru','Orang Tua','Siswa'];
    var nid=nextId_('Users'), batch=[], skip=[];
    (p.items||[]).forEach(function(it){
      var em=String(it.email||'').trim().toLowerCase(), nm=String(it.nama||'').trim();
      if(!nm||!em){ skip.push('baris data kurang'); return; }
      if(emails[em]){ skip.push(em+' duplikat'); return; }
      var role=String(it.role||'').trim();
      if(ROLES.indexOf(role)<0){ skip.push(em+' role tidak valid'); return; }
      var pw=String(it.password||'');
      if(pw.length<5){ skip.push(em+' password pendek'); return; }
      var sid=it.nis?(nisMap[normNis_(it.nis)]||''):'';
      if((role==='Orang Tua'||role==='Siswa')&&!sid){ skip.push(em+' NIS siswa tidak ketemu'); return; }
      emails[em]=1;
      batch.push([nid++,nm,em,hashPwd_(pw),role,sid,String(it.status||'Aktif')]);
    });
    appendMany_('Users',batch);
    log_(u,'Import Users',batch.length+' baris');
    return {success:true,message:batch.length+' pengguna dibuat'+(skip.length?' • dilewati: '+skip.slice(0,6).join('; ')+(skip.length>6?' …':'')+'.':'.')};
  });
}
/* ================= PERBAIKAN & SUSUN ULANG DATABASE ================= */
var OBSOLETE_SHEETS=['Agenda','Bimbingan','Jadwal','DataSiswa','Absensi','BimbinganWali','JadwalMengajar','_Backup'];
function apiDbScan(p){
  var u=auth_(p); need_(u,'backup');
  var missingSheets=[],missingCols={},obsolete=[],emptyRows={},missingStruktur=[],missingCfg=[],i;
  Object.keys(HEADERS).forEach(function(n){
    var s=ss_().getSheetByName(n);
    if(!s){ missingSheets.push(n); return; }
    var last=s.getLastColumn();
    var cur=last>0?s.getRange(1,1,1,last).getValues()[0]:[];
    var exp=HEADERS[n],miss=[];
    for(var c=0;c<exp.length;c++) if(String(cur[c]||'')!==exp[c]) miss.push({col:c+1,expected:exp[c],found:String(cur[c]||'')});
    if(miss.length) missingCols[n]=miss;
  });
  OBSOLETE_SHEETS.forEach(function(n){ if(ss_().getSheetByName(n)) obsolete.push(n); });
  Object.keys(HEADERS).forEach(function(n){
    var s=ss_().getSheetByName(n); if(!s||s.getLastRow()<2) return;
    var d=s.getDataRange().getValues(),cnt=0;
    for(i=1;i<d.length;i++){ var e=true; for(var j=0;j<d[i].length;j++) if(d[i][j]!==''){e=false;break;} if(e)cnt++; }
    if(cnt) emptyRows[n]=cnt;
  });
  if(ss_().getSheetByName('RaporStruktur')){
    var haveK={}, sd=read_('RaporStruktur');
    for(i=1;i<sd.length;i++) haveK[String(sd[i][0])]=1;
    STRUKTUR_WAJIB.forEach(function(rr){ if(!haveK[rr[0]]) missingStruktur.push(rr[0]); });
  }
  var cd=read_('Config'), cfgHave={};
  for(i=1;i<cd.length;i++) cfgHave[String(cd[i][0])]=1;
  CONFIG_WAJIB.forEach(function(k){ if(!cfgHave[k]) missingCfg.push(k); });
  return {success:true,missingSheets:missingSheets,missingCols:missingCols,obsolete:obsolete,emptyRows:emptyRows,
    missingStruktur:missingStruktur,missingCfg:missingCfg};
}
function hdrEnsure_(name){
  var s=sheet_(name), h=HEADERS[name], last=s.getLastColumn();
  if(last<h.length) s.getRange(1,last+1,1,h.length-last).setValues([h.slice(last)]).setFontWeight('bold');
  s.setFrozenRows(1);
}
function apiDbRepair(p){
  var u=auth_(p); need_(u,'backup');
  return lock_(function(){
    var log=[];
    if(p.addSheets){
      Object.keys(HEADERS).forEach(function(n){
        if(!ss_().getSheetByName(n)){ hdrEnsure_(n); log.push('Sheet dibuat: '+n); }
      });
    }
    if(p.addCols){
      Object.keys(HEADERS).forEach(function(n){
        if(!ss_().getSheetByName(n)) return;
        hdrEnsure_(n); log.push('Kolom diperiksa: '+n);
      });
    }
    if(p.delObsolete){
      OBSOLETE_SHEETS.forEach(function(n){
        var s=ss_().getSheetByName(n);
        if(s){ ss_().deleteSheet(s); log.push('Sheet usang dihapus: '+n); }
      });
    }
    if(p.delEmpty){
      Object.keys(HEADERS).forEach(function(n){
        var s=ss_().getSheetByName(n); if(!s||s.getLastRow()<2) return;
        var d=s.getDataRange().getValues(),rm=[];
        for(var r=d.length-1;r>=1;r--){ var e=true; for(var c=0;c<d[r].length;c++) if(d[r][c]!==''){e=false;break;} if(e)rm.push(r+1); }
        rm.forEach(function(rr){ s.deleteRow(rr); });
        if(rm.length) log.push(n+': '+rm.length+' baris kosong dihapus');
      });
      _rc={};_dc={};
    }
    if(p.fixStruktur && typeof ensureStruktur_==='function'){
      var n=ensureStruktur_();
      if(n) log.push('Bagian rapor ditambah: '+n);
    }
    if(p.fixCfg && typeof ensureConfig_==='function'){
      var m=ensureConfig_();
      if(m.length) log.push('Key config ditambah: '+m.join(', '));
    }
    SpreadsheetApp.flush();
    log_(u,'DB Repair',(log.join(' | ')||'tanpa perubahan').slice(0,400));
    return {success:true,message:log.length?log.join(' • '):'Tidak ada yang perlu diperbaiki.'};
  });
}
/* ================= GANTI PASSWORD SENDIRI ================= */
function apiGantiPassword(p){
  var u = auth_(p);
  if(String(p.baru||'').length < 5) return {success:false, message:'Password baru minimal 5 karakter.'};
  var d = read_('Users');
  for(var i=1;i<d.length;i++){
    if(String(d[i][0])===String(u.id)){
      if(String(d[i][3]) !== hashPwd_(p.old||'')) return {success:false, message:'Password lama salah.'};
      setRange_('Users', i+1, 4, [hashPwd_(p.baru)]);
      log_(u,'Ganti Password','');
      return {success:true, message:'Password berhasil diganti.'};
    }
  }
  return {success:false, message:'Pengguna tidak ditemukan.'};
}
function resetAdminPassword(){
  var d = read_('Users');
  for(var i=1;i<d.length;i++){
    if(String(d[i][2]).toLowerCase()==='admin@sekolah.id'){
      setRange_('Users', i+1, 4, [hashPwd_('admin123')]);
      Logger.log('OK: password admin direset ke admin123');
      return;
    }
  }
  Logger.log('Admin tidak ditemukan. Jalankan installDatabaseManual() dulu.');
}
/* ================= [v4.3] RESET PASSWORD MANDIRI VIA EMAIL ================= */
/* Publik (tanpa token): cari akun aktif berdasarkan email, buat password sementara 8
   karakter, kirim via email, dan catat di Audit. Rate-limit 2 menit per email agar
   tidak bisa dipakai spam. Respons selalu generik agar email pengguna tidak bisa dipetakan. */
function apiLupaPassword(p){
  var email=String(p.email||'').trim().toLowerCase();
  if(!email) return {success:false,message:'Masukkan email akun Anda.'};
  var rk='rp_'+email.replace(/[^a-z0-9]/g,'');
  try{
    var last=Number(CacheService.getScriptCache().get(rk))||0;
    if(last>Date.now())
      return {success:false,message:'Permintaan sudah dikirim. Coba lagi dalam '+Math.ceil((last-Date.now())/60000)+' menit.'};
  }catch(e){}
  var generic={success:true,message:'Jika email terdaftar dan akun aktif, password sementara telah dikirim. Periksa kotak masuk & folder spam, lalu segera ganti lewat menu Ganti Password.'};
  var ada=false, d0=read_('Users');
  for(var i=1;i<d0.length;i++) if(String(d0[i][2]).toLowerCase()===email&&String(d0[i][6])==='Aktif'){ ada=true; break; }
  if(!ada) return generic;
  var CS='ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789', pw='';
  for(var k=0;k<8;k++) pw+=CS.charAt(Math.floor(Math.random()*CS.length));
  var hasil=lock_(function(){
    var d=read_('Users');
    for(var j=1;j<d.length;j++){
      if(String(d[j][2]).toLowerCase()===email&&String(d[j][6])==='Aktif'){
        setRange_('Users', j+1, 4, [hashPwd_(pw)]);
        audit_(null,'Pengguna','Reset Password Mandiri',email,'','','Password sementara dikirim via email');
        log_(null,'Reset Password Mandiri',email);
        try{
          MailApp.sendEmail({to:email,subject:'[E-Rapor] Password sementara Anda',
            body:'Assalamualaikum '+String(d[j][1]||'')+',\n\nPassword sementara akun E-Rapor Anda:\n\n    '+pw+
              '\n\nSegera masuk ke aplikasi lalu ganti password melalui menu Ganti Password.\nJika Anda tidak meminta pengiriman ini, abaikan email ini — password lama Anda tidak berlaku lagi.\n\n— '+
              String(cfg_('NamaSekolah')||'E-Rapor')+' — '+now_()});
        }catch(me){ return {success:false,message:'Gagal mengirim email (layanan email/kuota). Coba lagi nanti atau hubungi Admin untuk reset manual.'}; }
        return generic;
      }
    }
    return generic;
  });
  if(hasil.success){ try{ CacheService.getScriptCache().put(rk,String(Date.now()+120000),130); }catch(e){} }
  return hasil;
}
/* ================= MUTASI SISWA & SURAT & TRANSKRIP ================= */
function nomorSurat_(nid){
  var BLN=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
  var d=new Date(), m=Number(Utilities.formatDate(d,Session.getScriptTimeZone(),'M'));
  var y=Utilities.formatDate(d,Session.getScriptTimeZone(),'yyyy');
  var no=String(nid); while(no.length<3) no='0'+no;
  return String(cfg_('KodeSurat')||'421.2')+'/'+no+'/'+BLN[m-1]+'/'+y;
}
function apiGetMutasi(p){
  var u=auth_(p);
  if(['Admin','Waka Kurikulum','Kepala Sekolah'].indexOf(u.role)<0)
    return {success:false,message:'Anda tidak memiliki akses ke data mutasi siswa.'};
  var ta=String(p.ta||taAktif_());
  var sw=read_('Siswa'), sMap={}, i;
  for(i=1;i<sw.length;i++) sMap[String(sw[i][0])]={nis:String(sw[i][1]||''),nisn:String(sw[i][2]||''),nama:String(sw[i][3]||'')};
  var kl=read_('Kelas'), kMap={};
  for(i=1;i<kl.length;i++) kMap[String(kl[i][0])]=String(kl[i][1]||'');
  var d=dataVals_('Mutasi',ta), out=[];
  for(i=1;i<d.length;i++){
    var r=d[i], s=sMap[String(r[1])]||{};
    out.push({id:String(r[0]), siswaId:String(r[1]), nis:s.nis||'-', nama:s.nama||'(dihapus)',
      tipe:String(r[2]), tanggal:String(r[3]||''), sekolah:String(r[4]||''),
      kelas:String(r[5]||''), kelasNama:kMap[String(r[5])]||String(r[5]||'')||'-',
      alasan:String(r[6]||''), ta:String(r[7]||''), semester:String(r[8]||''),
      nomor:String(r[9]||''), status:String(r[11]||'')});
  }
  out.sort(function(a,b){return String(b.tanggal).localeCompare(String(a.tanggal));});
  return {success:true, items:out, editable:canW_(u,'siswaW'), ta:ta};
}
function apiMutasiKeluar(p){
  var u=auth_(p); need_(u,'siswaW');
  var ta=taAktif_(), sem=semAktif_();
  return lock_(function(){
    var d=read_('Siswa'), row=-1, sw=null;
    for(var i=1;i<d.length;i++) if(String(d[i][0])===String(p.siswaId)){ row=i+1; sw={nis:String(d[i][1]),nama:String(d[i][3]),kelas:String(d[i][4])}; break; }
    if(row<0) return {success:false,message:'Siswa tidak ditemukan.'};
    if(String(d[row-1][9])==='Lulus') return {success:false,message:'Siswa berstatus Lulus tidak dapat dimutasi.'};
    setRange_('Siswa',row,10,['Pindah']);
    var nid=nextId_('Mutasi'), nomor=nomorSurat_(nid);
    append_('Mutasi',[nid,String(p.siswaId),'Keluar',String(p.tanggal||now_().slice(0,10)),String(p.sekolah||''),sw.kelas,String(p.alasan||''),ta,sem,nomor,u.id,'']);
    log_(u,'Mutasi Keluar',sw.nama+' → '+String(p.sekolah||''));
    return {success:true,message:sw.nama+' tercatat PINDAH KELUAR. Status siswa: Pindah.',nomor:nomor};
  });
}
function apiMutasiMasuk(p){
  var u=auth_(p); need_(u,'siswaW');
  var nis=String(p.nis||'').trim(), nama=String(p.nama||'').trim();
  if(!nama) return {success:false,message:'Nama siswa wajib diisi.'};
  var ta=taAktif_(), sem=semAktif_();
  return lock_(function(){
    var d=read_('Siswa'), sid='', row=-1, ada=false;
    for(var i=1;i<d.length;i++) if(nis && normNis_(d[i][1])===normNis_(nis)){ sid=String(d[i][0]); row=i+1; ada=true; break; }
    if(ada){
      setRange_('Siswa',row,10,['Aktif']);
      if(p.kelasId) setRange_('Siswa',row,5,[String(p.kelasId)]);
    }else{
      sid=String(nextId_('Siswa'));
      append_('Siswa',[sid,nis,String(p.nisn||''),nama,String(p.kelasId||''),String(p.jk||'L'),'','','','Aktif','','','']);
    }
    var nid=nextId_('Mutasi'), nomor=nomorSurat_(nid);
    append_('Mutasi',[nid,sid,'Masuk',String(p.tanggal||now_().slice(0,10)),String(p.sekolah||''),String(p.kelasId||''),String(p.alasan||''),ta,sem,nomor,u.id,'']);
    log_(u,'Mutasi Masuk',nama+' ← '+String(p.sekolah||''));
    return {success:true,message:nama+' tercatat PINDAH MASUK'+(ada?' (data lama diaktifkan kembali)':' (siswa baru dibuat)')+'.',nomor:nomor};
  });
}
function apiDeleteMutasi(p){
  var u=auth_(p); need_(u,'siswaW');
  return lock_(function(){
    var d=read_('Mutasi'), row=-1;
    for(var i=1;i<d.length;i++) if(String(d[i][0])===String(p.id)){ row=i+1; break; }
    if(row<0) return {success:false,message:'Catatan mutasi tidak ditemukan.'};
    var r=d[row-1], sid=String(r[1]), tipe=String(r[2]);
    var sudahBatal=String(r[11]||'')==='Dibatalkan';
    var sw=read_('Siswa'), srow=-1, snama='', sstat='';
    for(var j=1;j<sw.length;j++) if(String(sw[j][0])===sid){ srow=j+1; snama=String(sw[j][3]); sstat=String(sw[j][9]); break; }
    if(sudahBatal){
      if(srow>0){
        if(tipe==='Keluar') setRange_('Siswa',srow,10,['Pindah']);
        else if(sstat==='Aktif') setRange_('Siswa',srow,10,['Nonaktif']);
      }
      setRange_('Mutasi',row,12,['']);
      log_(u,'Aktifkan Mutasi',snama+' ('+tipe+')');
      return {success:true,message:'Efek mutasi '+snama+' diaktifkan kembali.'};
    }
    if(srow>0){
      if(tipe==='Keluar'){ if(sstat==='Pindah') setRange_('Siswa',srow,10,['Aktif']); }
      else { if(sstat==='Aktif') setRange_('Siswa',srow,10,['Nonaktif']); }
    }
    setRange_('Mutasi',row,12,['Dibatalkan']);
    log_(u,'Batalkan Mutasi',snama+' ('+tipe+')');
    return {success:true,message:'Mutasi '+snama+' dibatalkan — status siswa dipulihkan, catatan tetap terarsip.'};
  });
}
/* ---- TRANSKRIP: kumpulkan nilai lintas tahun (sheet utama + arsip) ---- */
function taOrderedList_(){
  var idx=read_('ArsipIndex'), arr=[];
  for(var i=1;i<idx.length;i++){ var t=String(idx[i][1]); if(arr.indexOf(t)<0) arr.push(t); }
  arr.sort(function(a,b){ return Number(a.split('/')[0])-Number(b.split('/')[0]); });
  var cur=taAktif_();
  if(arr.indexOf(cur)<0) arr.push(cur);
  return arr;
}
function apiGetTranskrip(p){
  var u=auth_(p);
  var L=lookups_(), sid=String(p.siswaId||''), taNow=taAktif_();
  var sw=L.siswa[sid];
  if(!sw) return {success:false,message:'Siswa tidak ditemukan.'};
  if(!canViewStudent_(u,sid,taNow,L)) return {success:false,message:'Anda tidak memiliki akses ke transkrip siswa ini.'};
  var tas=taOrderedList_(), sems=[], grid={}, no=0, i, j;
  for(i=0;i<tas.length;i++){
    ['Ganjil','Genap'].forEach(function(sm){
      no++; sems.push({no:no, ta:tas[i], semester:sm});
      var d=dataVals_('Nilai',tas[i]);
      for(j=1;j<d.length;j++){
        var r=d[j];
        if(String(r[1])!==sid || String(r[4])!==sm || String(r[5])!==tas[i]) continue;
        var mp=String(r[2]);
        if(!grid[mp]) grid[mp]={};
        grid[mp][String(no)]={akhir:r[9], predikat:String(r[10]||'')};
      }
    });
  }
  var KL=String(configMap_().KelompokList||'').split(',').map(function(x){return x.trim().toLowerCase();}).filter(Boolean);
  var kIdx=function(k){ var i2=KL.indexOf(String(k||'').toLowerCase()); return i2<0?99:i2; };
  var first={};
  sems.forEach(function(s){
    Object.keys(grid).forEach(function(mp){
      if(grid[mp][String(s.no)] && first[mp]===undefined) first[mp]=s.no;
    });
  });
  var mapels=Object.keys(grid).map(function(mp){
    var M=L.mapel[mp]||{};
    return {id:mp, nama:M.nama||'?', kelompok:M.kelompok||'Umum', urutan:Number(M.urutan)||0, firstNo:first[mp]||999};
  }).sort(function(a,b){
    return kIdx(a.kelompok)-kIdx(b.kelompok) || a.firstNo-b.firstNo || a.urutan-b.urutan || a.nama.localeCompare(b.nama);
  });
  var usum={};
  for(i=0;i<tas.length;i++){
    var du=dataVals_('USUM',tas[i]);
    for(j=1;j<du.length;j++){
      if(String(du[j][1])!==sid) continue;
      var mp2=String(du[j][2]);
      if(!usum[mp2]) usum[mp2]={};
      if(du[j][3]!==''&&du[j][3]!=null) usum[mp2].usum=Number(du[j][3]);
      if(du[j][4]!==''&&du[j][4]!=null) usum[mp2].uap=Number(du[j][4]);
    }
  }
  var kelas=L.kelas[String(sw.kelas)]||{}, kp=kepsekInfo_();
  return {success:true, siswa:{nama:sw.nama, nis:sw.nis, nisn:sw.nisn, kelasNama:(kelas.nama||'-'), ttl:'', ortu:sw.ortuNama||''},
    waliNama:(L.userMap[kelas.wali]||{}).nama||'-', waliTtd:(L.userMap[kelas.wali]||{}).ttd||'',
    kepsekNama:kp.nama, kepsekNip:kp.nip, kepsekTtd:kp.ttd,
    sekolahNama:String(configMap_().NamaSekolah||''), tempat:String(configMap_().TempatRapor||''),
    sems:sems, mapels:mapels, grid:grid, usum:usum};
}
function apiSaveUSUM(p){
  var u=auth_(p); need_(u,'master');
  var ta=String(p.ta||taAktif_());
  return lock_(function(){
    var d=read_('USUM'), n=0, i;
    var idx={};
    for(i=1;i<d.length;i++) idx[String(d[i][1])+'|'+String(d[i][2])+'|'+ta]=i;
    (p.items||[]).forEach(function(it){
      var usum=(it.usum===''||it.usum==null)?'':Number(it.usum);
      var uap=(it.uap===''||it.uap==null)?'':Number(it.uap);
      if(usum!==''&&(isNaN(usum)||usum<0||usum>100)) usum='';
      if(uap!==''&&(isNaN(uap)||uap<0||uap>100)) uap='';
      var key=String(p.siswaId)+'|'+String(it.mapelId)+'|'+ta;
      var row=idx.hasOwnProperty(key)?idx[key]:-1;
      if(usum===''&&uap===''){
        if(row>0){ setRange_('USUM', row+1, 4, ['','']); n++; } /* [FIX] dukung penghapusan */
        return;
      }
      if(row>0){ setRange_('USUM', row+1, 4, [usum,uap]); }
      else { append_('USUM',[nextId_('USUM'),String(p.siswaId),String(it.mapelId),usum,uap,ta,u.id]); }
      n++;
    });
    log_(u,'Simpan US/UM & UAP',String(p.siswaId)+' ('+n+' mapel)');
    return {success:true,message:'Nilai US/UM & UAP tersimpan ('+n+' mapel).'};
  });
}
function bersihkanDemo(){
  var ss=ss_(), log=[];
  var isDemoNama=function(s){ return /Contoh|demo\.id/i.test(String(s||'')); };
  var sw=read_('Siswa'), keepS=[], nS=0, delS={};
  for(var i=1;i<sw.length;i++){
    var nis=String(sw[i][1]);
    if(/^10[1-8]$/.test(nis)){ delS[String(sw[i][0])]=1; nS++; } else keepS.push(sw[i]);
  }
  if(nS){
    rewriteSheet_('Siswa', keepS);
    [['Nilai',1],['AbsensiRekap',1],['RaporLain',1],['Mutasi',1],['USUM',1],['PKNilai',1],['SiswaTahun',1]].forEach(function(x){
      var d=read_(x[0]), keep=[];
      for(i=1;i<d.length;i++){ if(delSet_(delS, String(d[i][x[1]]))) continue; keep.push(d[i]); }
      if(keep.length!==d.length-1) rewriteSheet_(x[0], keep);
    });
    log.push(nS+' siswa demo + datanya');
  }
  [[ 'Kelas', /^7[AB]$/ ], ['Mapel', /^(MTK|BIN|IPA|ENG|PABP)$/ ]].forEach(function(x){
    var d=read_(x[0]), keep=[], n=0;
    for(i=1;i<d.length;i++){ if(x[1].test(String(d[i][1]))){ n++; continue; } keep.push(d[i]); }
    if(n){ rewriteSheet_(x[0], keep); log.push(n+' baris '+x[0]+' demo'); }
  });
  var km=read_('KelasMapel');
  var kl=read_('Kelas'), ml=read_('Mapel');
  var klAda={}, mlAda={};
  for(i=1;i<kl.length;i++) klAda[String(kl[i][0])]=1;
  for(i=1;i<ml.length;i++) mlAda[String(ml[i][0])]=1;
  var keepKM=[], nKM=0;
  for(i=1;i<km.length;i++){ if(!klAda[String(km[i][1])]||!mlAda[String(km[i][2])]){ nKM++; continue; } keepKM.push(km[i]); }
  if(nKM){ rewriteSheet_('KelasMapel', keepKM); log.push(nKM+' pembagian demo'); }
  var us=read_('Users'), keepU=[], nU=0;
  for(i=1;i<us.length;i++){
    var em=String(us[i][2]).toLowerCase();
    if(isDemoNama(em)||isDemoNama(us[i][1])){ nU++; continue; }
    keepU.push(us[i]);
  }
  if(nU){ rewriteSheet_('Users', keepU); log.push(nU+' akun demo'); }
  var lg=sheet_('Log');
  if(lg.getLastRow()>1){ lg.getRange(2,1,lg.getLastRow()-1,6).clearContent(); inv_('Log'); log.push('log dikosongkan'); }
  SpreadsheetApp.flush();
  var msg=log.length?('BERSIH: '+log.join(', ')+'.'):'Tidak ada data demo yang ditemukan.';
  Logger.log(msg);
  return msg;
}
function delSet_(set,id){ return !!(set && id && set[String(id)]); }

/* =====================================================================
 * v4.0 — NOTIFIKASI OTOMATIS, AUDIT, ANALITIK, VALIDASI, BACKUP
 * ===================================================================== */

/* ---------- Helper umum v4 ---------- */
function snapRow_(name,d,i){
  var h=HEADERS[name]||[], o={};
  for(var j=0;j<h.length&&j<d[i].length;j++){
    var val=d[i][j];
    o[h[j]]=(val instanceof Date)?Utilities.formatDate(val,Session.getScriptTimeZone(),'yyyy-MM-dd HH:mm'):val;
  }
  return o;
}
function jsonShort_(v){
  if(v===null||v===undefined) return '';
  if(typeof v==='object'){
    var parts=[];
    for(var k in v){ if(v[k]===''||v[k]==null) continue; parts.push(k+'='+String(v[k]).slice(0,60)); }
    return parts.join(' | ').slice(0,900);
  }
  return String(v).slice(0,900);
}
function audit_(u, kategori, aksi, target, sebelum, sesudah, detail){
  try{
    append_('Audit',[nextId_('Audit'), now_(), u?u.id:'', u?u.nama:'Sistem', u?u.role:'-',
      String(kategori||'Umum'), String(aksi||''), String(target||''),
      jsonShort_(sebelum), jsonShort_(sesudah), String(detail||'')]);
  }catch(e){}
}
function pruneAudit_(){
  try{
    var sh=ss_().getSheetByName('Audit'); if(!sh) return;
    var total=sh.getLastRow(), MAX=5000;
    if(total>MAX+500) sh.deleteRows(2, total-MAX);
  }catch(e){}
}
function daysTo_(dateStr){
  var m=String(dateStr||'').match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if(!m) return null;
  var dl=new Date(Number(m[1]),Number(m[2])-1,Number(m[3]));
  var t=new Date(); t.setHours(0,0,0,0);
  return Math.round((dl-t)/86400000);
}

/* ---------- NOTIFIKASI ---------- */
function notifUnread_(uid){
  var key='nunread_'+String(uid);
  try{ var c=CacheService.getScriptCache().get(key); if(c!==null&&c!==undefined&&c!=='') return Number(c)||0; }catch(e){}
  var d=read_('Notif'), n=0;
  for(var i=1;i<d.length;i++) if(String(d[i][1])===String(uid)&&String(d[i][7]||'')!=='Ya') n++;
  try{ CacheService.getScriptCache().put(key,String(n),120); }catch(e){}
  return n;
}
function notifUnreadReset_(uid){ try{ CacheService.getScriptCache().remove('nunread_'+String(uid)); }catch(e){} }
function notifPush_(uid, tipe, judul, pesan, link){
  if(!uid) return;
  append_('Notif',[nextId_('Notif'), String(uid), String(tipe||'info'), String(judul||''), String(pesan||''), String(link||''), now_(), '']);
  notifUnreadReset_(uid);
  pruneNotif_();
}
/* rows: [uid, tipe, judul, pesan, link] — dedupe & batch */
function notifPushMany_(rows){
  if(!rows||!rows.length) return;
  var nid=nextId_('Notif'), now=now_(), uniq={}, out=[];
  rows.forEach(function(r){
    var uid=String(r[0]||''); if(!uid) return;
    var key=uid+'|'+String(r[1])+'|'+String(r[2])+'|'+String(r[3]);
    if(uniq[key]) return; uniq[key]=1;
    out.push([nid++, uid, String(r[1]||'info'), String(r[2]||''), String(r[3]||''), String(r[4]||''), now, '']);
  });
  if(out.length){
    appendMany_('Notif', out);
    out.forEach(function(r){ notifUnreadReset_(r[1]); });
    pruneNotif_();
  }
}
function pruneNotif_(){
  try{
    var sh=ss_().getSheetByName('Notif'); if(!sh) return;
    var total=sh.getLastRow(), MAX=600;
    if(total>MAX+50) sh.deleteRows(2, total-MAX);
  }catch(e){}
}
function apiGetNotif(p){
  var u=auth_(p);
  var d=read_('Notif'), out=[];
  for(var i=d.length-1;i>=0;i--){
    if(String(d[i][1])!==String(u.id)) continue;
    out.push({id:String(d[i][0]),tipe:String(d[i][2]),judul:String(d[i][3]),pesan:String(d[i][4]),link:String(d[i][5]||''),waktu:String(d[i][6]),baca:String(d[i][7]||'')==='Ya'});
    if(out.length>=80) break;
  }
  return {success:true, items:out, unread:notifUnread_(u.id)};
}
function apiNotifRead(p){
  var u=auth_(p);
  return lock_(function(){
    var d=read_('Notif'), patch={}, i, changed=0;
    var one=String(p.id||'');
    for(i=1;i<d.length;i++){
      if(String(d[i][1])!==String(u.id)) continue;
      if(one && String(d[i][0])!==one) continue;
      if(String(d[i][7]||'')==='Ya') continue;
      patch[i]=[ 'Ya' ]; changed++;
    }
    if(Object.keys(patch).length) writeContiguousPatches_('Notif',8,patch,1);
    notifUnreadReset_(u.id);
    return {success:true, message:changed+' notifikasi ditandai dibaca.', unread:notifUnread_(u.id)};
  });
}
function apiNotifClear(p){
  var u=auth_(p);
  return lock_(function(){
    var d=read_('Notif'), keep=[], removed=0, all=!!p.all;
    for(var i=1;i<d.length;i++){
      var mine=String(d[i][1])===String(u.id);
      var isRead=String(d[i][7]||'')==='Ya';
      if(mine&&(all||isRead)){ removed++; continue; }
      keep.push(d[i]);
    }
    if(removed) rewriteSheet_('Notif', keep);
    notifUnreadReset_(u.id);
    return {success:true, message:removed+' notifikasi dihapus.'};
  });
}
function apiNotifCount(p){
  var u=auth_(p);
  return {success:true, count:notifUnread_(u.id)};
}
/* [v4.3] Preferensi notifikasi per pengguna (sheet NotifPref; bawaan: semua aktif) */
function notifPrefMap_(){
  var d=read_('NotifPref'), out={};
  for(var i=1;i<d.length;i++)
    out[String(d[i][0])]={email:String(d[i][1]||'Ya')!=='Tidak',pengingat:String(d[i][2]||'Ya')!=='Tidak'};
  return out;
}
function notifPrefOf_(uid){
  var m=notifPrefMap_();
  return m[String(uid)]||{email:true,pengingat:true};
}
function apiNotifPref(p){
  var u=auth_(p);
  if(p.get){ var pr=notifPrefOf_(u.id); return {success:true,emailAktif:pr.email?'Ya':'Tidak',pengingat:pr.pengingat?'Ya':'Tidak'}; }
  return lock_(function(){
    var em=String(p.emailAktif||'Ya')!=='Tidak', pg=String(p.pengingat||'Ya')!=='Tidak';
    var d=read_('NotifPref');
    for(var i=1;i<d.length;i++) if(String(d[i][0])===String(u.id)){
      setRange_('NotifPref',i+1,2,[em?'Ya':'Tidak',pg?'Ya':'Tidak']);
      return {success:true,message:'Preferensi notifikasi tersimpan.'};
    }
    append_('NotifPref',[u.id,em?'Ya':'Tidak',pg?'Ya':'Tidak']);
    return {success:true,message:'Preferensi notifikasi tersimpan.'};
  });
}
/* Email dengan pengaman kuota harian */
function mailAllow_(){
  if(String(cfg_('NotifEmailAktif')||'Ya')!=='Ya') return false;
  var tstr=Utilities.formatDate(new Date(),Session.getScriptTimeZone(),'yyyyMMdd');
  var k='mailcnt_'+tstr, c=0;
  try{ c=Number(CacheService.getScriptCache().get(k))||0; }catch(e){}
  if(c>=60) return false;
  try{ CacheService.getScriptCache().put(k,String(c+1),86400); }catch(e){}
  return true;
}
function mailSend_(to, subj, body){
  if(!to||!mailAllow_()) return false;
  try{ MailApp.sendEmail({to:to, subject:subj, body:body}); return true; }catch(e){ return false; }
}
/* Notifikasi wali kelas saat nilai guru masuk / lengkap (dipanggil apiSaveNilai) */
function notifNilaiMasuk_(u, L, kelasId, mapelId, sem, ta, filledAfter, rosterN){
  var waliId=String((L.kelas[String(kelasId)]||{}).wali||'');
  if(!waliId||rosterN<=0||filledAfter<=0) return;
  var mpNama=(L.mapel[String(mapelId)]||{}).nama||'-', klNama=(L.kelas[String(kelasId)]||{}).nama||'-';
  var tstr=now_().slice(0,10);
  if(filledAfter>=rosterN){
    var kf='nfull_'+kelasId+'|'+mapelId+'|'+sem+'|'+ta;
    var sudah=''; try{ sudah=CacheService.getScriptCache().get(kf); }catch(e){}
    if(!sudah){
      notifPush_(waliId,'nilai','Nilai lengkap — '+mpNama+' ('+klNama+')',
        'Nilai '+mpNama+' kelas '+klNama+' semester '+sem+' sudah lengkap untuk '+rosterN+' siswa (diisi oleh '+u.nama+').','rapor');
      try{ CacheService.getScriptCache().put(kf,'1',21600); }catch(e){}
    }
  } else {
    var ks='nstart_'+kelasId+'|'+mapelId+'|'+sem+'|'+ta+'|'+tstr;
    var sd2=''; try{ sd2=CacheService.getScriptCache().get(ks); }catch(e){}
    if(!sd2){
      notifPush_(waliId,'nilai','Nilai masuk — '+mpNama+' ('+klNama+')',
        'Guru '+u.nama+' mulai mengisi nilai '+mpNama+' kelas '+klNama+' ('+filledAfter+'/'+rosterN+' siswa).','rapor');
      try{ CacheService.getScriptCache().put(ks,'1',86400); }catch(e){}
    }
  }
}
/* Tick harian: pengingat guru, deadline, peringatan kelengkapan */
function notifTick_(manual){
  var res={guru:0, email:0, wali:0, admin:0, ortu:0, skipped:false};
  try{
    var ta=taAktif_(), sem=semAktif_();
    var L=lookups_();
    var tstr=Utilities.formatDate(new Date(),Session.getScriptTimeZone(),'yyyy-MM-dd');
    /* Pengingat guru: dedupe 1x/hari (kecuali manual) */
    var pkey='pgs_'+tstr;
    var sudah=''; try{ sudah=CacheService.getScriptCache().get(pkey); }catch(e){}
    if(sudah && !manual){ res.skipped=true; return res; }
    var kmByKelas={};
    L.kelasMapel.forEach(function(k){ var cid=String(k.kelasId); (kmByKelas[cid]=kmByKelas[cid]||[]).push(k); });
    var nd=dataVals_('Nilai',ta), fill={};
    for(var i=1;i<nd.length;i++){
      var r=nd[i];
      if(String(r[4])!==sem||String(r[5])!==ta) continue;
      if((Number(r[9])||0)>0){ var kk=String(r[3])+'|'+String(r[2]); fill[kk]=(fill[kk]||0)+1; }
    }
    var perGuru={}, kelasKurang={}, kelasKurangMapel={};
    Object.keys(kmByKelas).forEach(function(kid){
      var roster=0; try{ roster=rosterLite_(kid,ta).length; }catch(e){}
      if(!roster) return;
      kmByKelas[kid].forEach(function(k){
        var kurang=roster-(fill[kid+'|'+String(k.mapelId)]||0);
        if(kurang<0) kurang=0;
        if(kurang>0&&k.guruId){
          var g=perGuru[String(k.guruId)]=perGuru[String(k.guruId)]||{nama:(L.userMap[k.guruId]||{}).nama||('Guru '+k.guruId),items:[],total:0};
          var kn=(L.kelas[kid]||{}).nama||'-', mn=(L.mapel[k.mapelId]||{}).nama||'-';
          if(g.items.length<12) g.items.push(kn+' · '+mn+' (kurang '+kurang+' siswa)');
          g.total+=kurang;
          kelasKurang[kid]=(kelasKurang[kid]||0)+1;
          kelasKurangMapel[kid]=kelasKurangMapel[kid]||[];
          if(kelasKurangMapel[kid].length<8) kelasKurangMapel[kid].push(mn);
        }
      });
    });
    /* Email guru: ambil dari sheet Users */
    var ud=read_('Users'), emailMap={};
    for(i=1;i<ud.length;i++) emailMap[String(ud[i][0])]=String(ud[i][2]||'');
    var pref=notifPrefMap_(); /* [v4.3] hormati preferensi per pengguna */
    var nRows=[];
    Object.keys(perGuru).forEach(function(gid){
      var g=perGuru[gid], pf=pref[gid]||{};
      if(pf.pengingat===false){ return; } /* guru memilih tidak diingatkan */
      nRows.push([gid,'pengingat','Pengingat pengisian nilai ('+g.total+' slot kurang)',g.items.join('; '),'nilai']);
      if(pf.email!==false&&mailAllow_()){
        var em=emailMap[gid];
        if(em&&mailSend_(em,'[E-Rapor] Pengingat pengisian nilai '+sem+' '+ta,
          'Assalamualaikum '+g.nama+',\n\nBerdasarkan pemantauan E-Rapor, terdapat pengisian nilai yang belum lengkap:\n\n- '+g.items.join('\n- ')+
          '\n\nSilakan lengkapi melalui aplikasi E-Rapor Digital (menu Input Nilai).'+
          '\n\nPesan otomatis — '+String(cfg_('NamaSekolah')||'E-Rapor')+' — '+now_())) res.email++;
      }
      res.guru++;
    });
    notifPushMany_(nRows);
    /* Deadline pengisian rapor (diatur Admin di Konfigurasi) */
    var dl=String(cfg_('Deadline'+String(sem))||'');
    var sisa=daysTo_(dl);
    if(sisa!==null){
      var judul=(sisa>=0)?('Deadline rapor '+sem+' — H-'+sisa):('Deadline rapor '+sem+' TERLAMBAT '+Math.abs(sisa)+' hari');
      Object.keys(kelasKurang).forEach(function(kid){
        var K=L.kelas[kid]||{};
        if(!K.wali) return;
        if((pref[String(K.wali)]||{}).pengingat===false) return; /* [v4.3] wali memilih jeda pengingat */
        notifPush_(K.wali,'deadline',judul,(K.nama||'-')+': '+(kelasKurangMapel[kid]||[]).join(', ')+' belum lengkap.'+(sisa<0?' Segera lengkapi.':''),'nilai');
        res.wali++;
      });
    }
    /* Peringatan kelengkapan untuk Admin */
    var nKelasKurang=Object.keys(kelasKurang).length;
    if(nKelasKurang>0){
      var admins=[];
      for(i=1;i<ud.length;i++) if(String(ud[i][4])==='Admin'&&String(ud[i][6]||'')==='Aktif') admins.push(String(ud[i][0]));
      var dtx=(sisa===null)?'':' Deadline '+sem+': '+(sisa>=0?('H-'+sisa):('terlewat '+Math.abs(sisa)+' hari'))+'.';
      admins.forEach(function(aid){
        notifPush_(aid,'peringatan','Data rapor belum lengkap',nKelasKurang+' kelas masih memiliki nilai yang belum terisi.'+dtx,'analitik');
        res.admin++;
      });
    }
    /* [v4.4] Peringatan alpa ke akun Orang Tua/Siswa (dedupe 1x per semester via penanda pesan) */
    if(String(cfg_('NotifOrtuAktif')||'Ya')==='Ya'){
      var amb=Math.max(1,Number(cfg_('AlpaRisiko'))||5);
      var ad=dataVals_('AbsensiRekap',ta), byS={};
      for(i=1;i<ad.length;i++){
        var ar=ad[i];
        if(String(ar[3])!==sem||String(ar[4])!==ta) continue;
        var al=Number(ar[8])||0;
        if(al>=amb) byS[String(ar[1])]=al;
      }
      var sidAl=Object.keys(byS);
      if(sidAl.length){
        var sudahAlpa={};
        var nd2=read_('Notif');
        for(i=1;i<nd2.length;i++)
          if(String(nd2[i][2])==='alpa'&&String(nd2[i][4]||'').indexOf('(semester '+sem+' TA '+ta+')')>=0) sudahAlpa[String(nd2[i][1])]=1;
        var aRows=[];
        sidAl.forEach(function(sidX){
          var swA=L.siswa[sidX]||{};
          var kn2=(L.kelas[String(swA.kelas||'')]||{}).nama||'-';
          ortuUidsOf_(sidX, ud).forEach(function(ou){
            var pf2=pref[ou.id]||{};
            if(pf2.pengingat===false) return;
            if(sudahAlpa[ou.id]) return;
            aRows.push([ou.id,'alpa','Peringatan alpa — '+(swA.nama||'siswa'),
              'Anak Anda ('+kn2+') tercatat alpa '+byS[sidX]+' hari pada semester '+sem+' — melewati ambang '+amb+' hari. Mohon pembinaan dari keluarga. (semester '+sem+' TA '+ta+')','raporsaya']);
            if(pf2.email!==false&&ou.email)
              mailSend_(ou.email,'[E-Rapor] Peringatan alpa — '+(swA.nama||''),
                'Assalamualaikum '+ou.nama+',\n\nAnak Anda '+(swA.nama||'')+' ('+kn2+') tercatat alpa '+byS[sidX]+' hari pada semester '+sem+' tahun ajaran '+ta+', melewati ambang '+amb+' hari.\n\nMohon bimbingan dan pendampingan dari keluarga. Rekap absensi dapat dilihat pada rapor melalui menu "Rapor Saya".\n\nPesan otomatis — '+String(cfg_('NamaSekolah')||'E-Rapor')+' — '+now_());
          });
        });
        notifPushMany_(aRows);
        res.ortu=aRows.length;
      }
    }
    try{ CacheService.getScriptCache().put(pkey,'1',86400); }catch(e){}
    pruneAudit_();
    log_(null,'Notifikasi Tick','guru:'+res.guru+' email:'+res.email+' wali:'+res.wali+' admin:'+res.admin+' ortu:'+res.ortu);
  }catch(e){ try{ Logger.log('notifTick_ ERR '+e); }catch(e2){} }
  return res;
}
function apiNotifBlast(p){
  var u=auth_(p); need_(u,'backup');
  var res=notifTick_(true);
  return {success:true, message:'Pengingat dijalankan: '+res.guru+' guru dinotifikasi, '+res.email+' email terkirim, '+res.wali+' wali kelas, '+res.admin+' admin.'+(res.ortu?', '+res.ortu+' orang tua diperingatkan (alpa)':'')+'.'};
}
function apiSetupNotifTrigger(p){
  var u=auth_(p); need_(u,'config');
  var jam=Math.min(23,Math.max(0,Number(p.jam)||Number(cfg_('NotifJamPengingat'))||7));
  ScriptApp.getProjectTriggers().forEach(function(t){ if(t.getHandlerFunction()==='notifTickTrigger_') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('notifTickTrigger_').timeBased().everyDays(1).atHour(jam).create();
  setCfg_('NotifJamPengingat',String(jam));
  log_(u,'Trigger Notifikasi','harian jam '+jam+':00');
  return {success:true, message:'Pengingat otomatis aktif — setiap hari pukul '+jam+':00.'};
}
function notifTickTrigger_(){ notifTick_(false); }

/* ---------- AUDIT LOG API ---------- */
function apiGetAudit(p){
  var u=auth_(p); need_(u,'backup');
  var kategori=String(p.kategori||''), q=String(p.q||'').toLowerCase();
  var limit=Math.min(400,Math.max(10,Number(p.limit)||100));
  var sh=ss_().getSheetByName('Audit');
  var total=sh?sh.getLastRow():0, out=[];
  if(total>1){
    var tail=Math.min(total-1,4000);
    var d=sh.getRange(total-tail+1,1,tail,11).getValues();
    for(var i=d.length-1;i>=0&&out.length<limit;i--){
      var r=d[i];
      if(kategori&&String(r[5])!==kategori) continue;
      if(q){
        var gab=String(r[1])+' '+String(r[2])+' '+String(r[6])+' '+String(r[7])+' '+String(r[10])+' '+String(r[8])+' '+String(r[9]);
        if(gab.toLowerCase().indexOf(q)<0) continue;
      }
      out.push({id:String(r[0]),ts:String(r[1]),nama:String(r[2]),role:String(r[3]),kategori:String(r[5]),
        aksi:String(r[6]),target:String(r[7]),sebelum:String(r[8]||''),sesudah:String(r[9]||''),detail:String(r[10]||'')});
    }
  }
  return {success:true, items:out};
}
function apiAuditClear(p){
  var u=auth_(p); need_(u,'backup');
  var keep=Math.max(0,Number(p.keepDays)||0);
  return lock_(function(){
    var d=read_('Audit'), removed=0, keepRows=[];
    var batas='';
    if(keep>0){
      var b=new Date(Date.now()-keep*86400000);
      batas=Utilities.formatDate(b,Session.getScriptTimeZone(),'yyyy-MM-dd HH:mm');
    }
    for(var i=1;i<d.length;i++){
      var ts=String(d[i][1]||'');
      if(keep>0&&ts>=batas) keepRows.push(d[i]); else removed++;
    }
    if(removed) rewriteSheet_('Audit', keepRows);
    log_(u,'Hapus Audit',removed+' entri dihapus');
    return {success:true, message:removed+' entri audit dihapus'+(keep>0?' — menyisakan '+keep+' hari terakhir.':'.')};
  });
}

/* ---------- ANALITIK AKADEMIK ---------- */
function analyticsScope_(u, L, kelasScope){
  var ids=[];
  if(u.role==='Wali Kelas'){
    /* [FIX] Wali Kelas yang juga mengampu mapel bisa lihat analitik kelas yang diajar */
    var w=waliOf_(u.id); if(w) ids.push(String(w));
    L.kelasMapel.forEach(function(k){ if(String(k.guruId)===String(u.id)&&ids.indexOf(String(k.kelasId))<0) ids.push(String(k.kelasId)); });
  }
  else if(u.role==='Guru'){
    L.kelasMapel.forEach(function(k){ if(String(k.guruId)===String(u.id)&&ids.indexOf(String(k.kelasId))<0) ids.push(String(k.kelasId)); });
  } else {
    Object.keys(L.kelas).forEach(function(id){ ids.push(String(id)); });
  }
  if(kelasScope&&String(kelasScope)!=='all') ids=ids.filter(function(id){ return String(id)===String(kelasScope); });
  return ids;
}
function analyticsPayload_(u, ta, sem, kelasScope){
  var L=lookups_();
  var kelasIds=analyticsScope_(u,L,kelasScope);
  var kNama={}, kelasSorted=[];
  kelasIds.forEach(function(id){ kNama[id]=(L.kelas[id]||{}).nama||'-'; });
  kelasSorted=kelasIds.slice().sort(function(a,b){ return String(kNama[a]).localeCompare(String(kNama[b])); });
  var rosterN={}, kmByKelas={};
  kelasIds.forEach(function(id){
    try{ rosterN[id]=rosterLite_(id,ta).length; }catch(e){ rosterN[id]=0; }
    kmByKelas[id]=[];
  });
  L.kelasMapel.forEach(function(k){
    var cid=String(k.kelasId);
    if(kmByKelas[cid]) kmByKelas[cid].push(k);
  });
  kelasIds.forEach(function(id){ kmByKelas[id].sort(function(a,b){ return (a.urutan-b.urutan)||String(a.id).localeCompare(String(b.id)); }); });
  /* Agregasi nilai */
  var kmAgg={}, perS={}, pred={A:0,B:0,C:0,D:0}, totalFilled=0, totalSlots=0;
  var d=dataVals_('Nilai',ta), i, r;
  for(i=1;i<d.length;i++){
    r=d[i];
    if(String(r[4])!==sem||String(r[5])!==ta) continue;
    var kid=String(r[3]);
    if(kmAgg[kid+'|'+String(r[2])]===undefined&&!kmByKelas[kid]) continue;
    if(!kmByKelas[kid]) continue;
    var mi=String(r[2]), na=Number(r[9])||0, sid=String(r[1]);
    var e=kmAgg[kid+'|'+mi]=kmAgg[kid+'|'+mi]||{sum:0,cnt:0,below:0};
    if(na>0){
      e.sum+=na; e.cnt++; totalFilled++;
      var kkmv=kkmFast_(kid,mi);
      var diBawahKKM=(na<kkmv);
      if(diBawahKKM) e.below++;
      var ps=perS[sid]=perS[sid]||{sum:0,cnt:0,below:0,mp:{}};
      ps.sum+=na; ps.cnt++;
      if(diBawahKKM){ ps.below++; ps.mp[mi]=Math.round(na); }
      var pr=String(r[10]||'');
      if(pred[pr]!==undefined) pred[pr]++;
    }
  }
  kelasIds.forEach(function(id){ totalSlots+=rosterN[id]*kmByKelas[id].length; });
  /* Ringkasan per kelas */
  var kelasOut=[];
  kelasSorted.forEach(function(id){
    var sum=0,cnt=0,below=0,filled=0;
    kmByKelas[id].forEach(function(k){
      var e=kmAgg[id+'|'+String(k.mapelId)];
      if(e&&e.cnt){ sum+=e.sum; cnt+=e.cnt; below+=e.below; filled+=e.cnt; }
    });
    kelasOut.push({id:id,nama:kNama[id],avg:cnt?Math.round(sum/cnt):0,filled:filled,expected:rosterN[id]*kmByKelas[id].length,below:below,
      status:'',wali:(L.userMap[(L.kelas[id]||{}).wali]||{}).nama||'-'});
  });
  var rd=read_('RaporStatus');
  for(i=1;i<rd.length;i++){
    if(String(rd[i][2])!==sem||String(rd[i][3])!==String(ta)) continue;
    kelasOut.forEach(function(k){ if(String(k.id)===String(rd[i][1])) k.status=String(rd[i][4]); });
  }
  /* Ringkasan per mapel (lintas kelas dalam cakupan) */
  var mpAgg={}, urutMapel={};
  kelasIds.forEach(function(id){ kmByKelas[id].forEach(function(k){ urutMapel[String(k.mapelId)]=Number(k.urutan)||Number((L.mapel[k.mapelId]||{}).urutan)||0; }); });
  Object.keys(kmAgg).forEach(function(key){
    var parts=key.split('|'), e=kmAgg[key];
    var m=mpAgg[parts[1]]=mpAgg[parts[1]]||{sum:0,cnt:0,below:0};
    m.sum+=e.sum; m.cnt+=e.cnt; m.below+=e.below;
  });
  var mapelOut=Object.keys(mpAgg).map(function(mi){
    var M=L.mapel[mi]||{};
    return {id:mi,kode:M.kode||'',nama:M.nama||'-',avg:mpAgg[mi].cnt?Math.round(mpAgg[mi].sum/mpAgg[mi].cnt):0,
      filled:mpAgg[mi].cnt,below:mpAgg[mi].below,kkm:Number(M.kkm)||70,urutan:urutMapel[mi]||99};
  }).sort(function(a,b){ return a.urutan-b.urutan||a.nama.localeCompare(b.nama); });
  /* Matriks kelas × mapel (avg) */
  var matrix=[];
  kelasSorted.forEach(function(kid){
    kmByKelas[kid].forEach(function(k){
      var e=kmAgg[kid+'|'+String(k.mapelId)];
      matrix.push({kelasId:kid,mapelId:String(k.mapelId),
        avg:(e&&e.cnt)?Math.round(e.sum/e.cnt):0,filled:e?e.cnt:0,below:e?e.below:0,
        kkm:kkmFast_(kid,String(k.mapelId))});
    });
  });
  /* Peringkat per kelas + tren semester sebelumnya (Genap → Ganjil) */
  var prevSem=(String(sem)==='Genap')?'Ganjil':'';
  var prevAvg={};
  if(prevSem){
    for(i=1;i<d.length;i++){
      r=d[i];
      if(String(r[4])!==prevSem||String(r[5])!==String(ta)) continue;
      var na2=Number(r[9])||0; if(na2<=0) continue;
      var s2=String(r[1]);
      prevAvg[s2]=prevAvg[s2]||{sum:0,cnt:0};
      prevAvg[s2].sum+=na2; prevAvg[s2].cnt++;
    }
  }
  var ranking={};
  kelasSorted.forEach(function(kid){
    var list=[];
    try{ rosterOf_(L,kid,ta).forEach(function(rr2){ list.push(rr2); }); }catch(e){}
    var rows=list.map(function(s){
      var ps=perS[s.id];
      var avg=ps&&ps.cnt?Math.round(ps.sum/ps.cnt):0;
      var pv=prevAvg[s.id];
      var pavg=(pv&&pv.cnt)?Math.round(pv.sum/pv.cnt):0;
      return {i:s.id,n:s.nis,m:s.nama,a:avg,c:ps?ps.cnt:0,r:0,d:(pavg>0&&avg>0)?(avg-pavg):0};
    });
    rows.filter(function(x){ return x.a>0; }).sort(function(a,b){ return b.a-a.a||String(a.m).localeCompare(String(b.m)); })
      .forEach(function(x,idx){ x.r=idx+1; });
    ranking[kid]=rows;
  });
  /* Siswa di bawah KKM */
  var belowKkm=[];
  kelasSorted.forEach(function(kid){
    Object.keys(perS).forEach(function(sid){
      var ps=perS[sid];
      if(!ps||!ps.cnt) return;
      var belongs=false;
      try{ belongs=rosterLite_(kid,ta).some(function(x){ return String(x.id)===sid; }); }catch(e){}
      if(!belongs) return;
      Object.keys(ps.mp).forEach(function(mi){
        var sw=L.siswa[sid]||{};
        belowKkm.push({i:sid,nis:sw.nis||'',n:sw.nama||'-',kelas:kNama[kid],mapel:(L.mapel[mi]||{}).nama||'-',akhir:ps.mp[mi],kkm:kkmFast_(kid,mi)});
      });
    });
  });
  belowKkm.sort(function(a,b){ return a.akhir-b.akhir; });
  belowKkm=belowKkm.slice(0,400);
  /* Progres pengisian per guru */
  var guruAgg={};
  kelasIds.forEach(function(kid){
    var rn=rosterN[kid]||0;
    kmByKelas[kid].forEach(function(k){
      if(!k.guruId) return;
      var g=guruAgg[String(k.guruId)]=guruAgg[String(k.guruId)]||{slots:0,filled:0,items:[]};
      g.slots+=rn;
      var e=kmAgg[kid+'|'+String(k.mapelId)];
      g.filled+=e?e.cnt:0;
      if(e&&e.cnt<rn&&g.items.length<10) g.items.push(kNama[kid]+' · '+((L.mapel[k.mapelId]||{}).nama||'-')+' ('+(rn-e.cnt)+' kurang)');
    });
  });
  var ud=read_('Users'), guruOut=[];
  Object.keys(guruAgg).forEach(function(gid){
    var g=guruAgg[gid], un=ud.length?null:null, nm=(L.userMap[gid]||{}).nama||'-', em='';
    for(var q=1;q<ud.length;q++) if(String(ud[q][0])===gid){ em=String(ud[q][2]||''); break; }
    guruOut.push({id:gid,nama:nm,email:em,slots:g.slots,filled:g.filled,pct:g.slots?Math.round(g.filled/g.slots*100):0,items:g.items});
  });
  guruOut.sort(function(a,b){ return a.pct-b.pct; });
  /* Prediksi siswa berisiko */
  var alpaMin=Math.max(1,Number(cfg_('AlpaRisiko'))||5);
  var alpaMap={};
  var ad=dataVals_('AbsensiRekap',ta);
  for(i=1;i<ad.length;i++){
    r=ad[i];
    if(String(r[3])!==sem||String(r[4])!==String(ta)) continue;
    var a3=Number(r[8])||0;
    if(a3>0) alpaMap[String(r[1])]=(alpaMap[String(r[1])]||0)+a3;
  }
  var berisiko=[];
  Object.keys(perS).forEach(function(sid){
    var ps=perS[sid];
    if(!ps.cnt) return;
    var reasons=[];
    if(ps.below>=2) reasons.push(ps.below+' mapel di bawah KKM');
    var avg=Math.round(ps.sum/ps.cnt);
    if(ps.below===1) reasons.push('1 mapel di bawah KKM');
    if(alpaMap[sid]>=alpaMin) reasons.push('Alpa '+alpaMap[sid]+' hari');
    if(!reasons.length) return;
    var kid=''; kelasSorted.forEach(function(k2){ if(!kid){ try{ if(rosterLite_(k2,ta).some(function(x){return String(x.id)===sid;})) kid=k2; }catch(e){} } });
    var sw=L.siswa[sid]||{};
    berisiko.push({i:sid,nis:sw.nis||'',n:sw.nama||'-',kelas:kid?kNama[kid]:'-',avg:avg,below:ps.below,alpa:alpaMap[sid]||0,reasons:reasons});
  });
  berisiko.sort(function(a,b){ return b.below-a.below||b.alpa-a.alpa; });
  berisiko=berisiko.slice(0,200);
  /* Statistik utama */
  var totSum=0,totCnt=0,totBelow=0;
  Object.keys(kmAgg).forEach(function(k2){ var e=kmAgg[k2]; totSum+=e.sum; totCnt+=e.cnt; totBelow+=e.below; });
  var dl=String(cfg_('Deadline'+String(sem))||'');
  return {ta:ta,sem:sem,generatedAt:now_(),
    stats:{kelas:kelasIds.length,siswa:Object.keys(perS).length,rata:totCnt?Math.round(totSum/totCnt):0,
      belowKkm:totBelow,persenBelow:totCnt?Math.round(totBelow/totCnt*100):0,
      kelengkapan:totalSlots?Math.round(totalFilled/totalSlots*100):0},
    kelas:kelasOut,mapel:mapelOut,matrix:matrix,
    distribusi:{A:pred.A,B:pred.B,C:pred.C,D:pred.D,
      kosong:Math.max(0,totalSlots-totalFilled)},
    ranking:ranking,belowKkm:belowKkm,guru:guruOut,berisiko:berisiko,
    deadline:{tanggal:dl,sisa:daysTo_(dl)}};
}
function apiGetAnalytics(p){
  var u=auth_(p);
  if(u.role==='Orang Tua'||u.role==='Siswa') return {success:false,message:'Analitik hanya untuk guru, wali kelas, dan pimpinan.'};
  var ta=String(p.ta||taAktif_()), sem=String(p.semester||semAktif_()), scope=String(p.kelasId||'all');
  if(scope!=='all'&&!canViewClass_(u,scope,ta)) return {success:false,message:'Anda tidak memiliki akses ke kelas ini.'};
  var ver='0';
  try{ ver=CacheService.getScriptCache().get('dash_v2_ver')||'0'; }catch(e){}
  var ck='anl2_'+u.role+'_'+u.id+'_'+ta+'_'+sem+'_'+scope+'_'+ver;
  try{ var c=CacheService.getScriptCache().get(ck); if(c) return JSON.parse(c); }catch(e){}
  var d=analyticsPayload_(u,ta,sem,scope);
  var out={success:true, an:d};
  try{ var s=JSON.stringify(out); if(s.length<98000) CacheService.getScriptCache().put(ck,s,90); }catch(e){}
  return out;
}
/* ---------- [v4.3] TREN ANTAR-SEMESTER ---------- */
function apiGetTren(p){
  var u=auth_(p);
  if(u.role==='Orang Tua'||u.role==='Siswa') return {success:false,message:'Analitik hanya untuk guru, wali kelas, dan pimpinan.'};
  var ta=String(p.ta||taAktif_());
  var ver='0';
  try{ ver=CacheService.getScriptCache().get('dash_v2_ver')||'0'; }catch(e){}
  var ck='tren2_'+u.role+'_'+u.id+'_'+ta+'_'+ver;
  try{ var c=CacheService.getScriptCache().get(ck); if(c) return JSON.parse(c); }catch(e){}
  var L=lookups_();
  var kelasIds=analyticsScope_(u,L,'all');
  var kNama={};
  kelasIds.forEach(function(id){ kNama[id]=(L.kelas[id]||{}).nama||'-'; });
  var kelasSorted=kelasIds.slice().sort(function(a,b){ return String(kNama[a]).localeCompare(String(kNama[b])); });
  var kmByKelas={}, urutM={};
  kelasIds.forEach(function(id){ kmByKelas[id]=[]; });
  L.kelasMapel.forEach(function(k){
    var cid=String(k.kelasId);
    if(kmByKelas[cid]) kmByKelas[cid].push(k);
    urutM[String(k.mapelId)]=Number(k.urutan)||99;
  });
  /* Satu kali baca data nilai — kumpulkan rata-rata Ganjil & Genap sekaligus */
  var agg={}, d=dataVals_('Nilai',ta), i, r;
  for(i=1;i<d.length;i++){
    r=d[i];
    var semX=String(r[4]);
    if(semX!=='Ganjil'&&semX!=='Genap') continue;
    var kid=String(r[3]);
    if(!kmByKelas[kid]) continue;
    var na=Number(r[9])||0;
    if(na<=0) continue;
    var key=semX+'|'+kid+'|'+String(r[2]);
    var e=agg[key]=agg[key]||{sum:0,cnt:0};
    e.sum+=na; e.cnt++;
  }
  function avgE(sem,kid,mid){ return agg[sem+'|'+String(kid)+'|'+String(mid)]; }
  var kelasOut=kelasSorted.map(function(kid){
    var g=0,gc=0,p2=0,pc=0;
    kmByKelas[kid].forEach(function(k){
      var e1=avgE('Ganjil',kid,k.mapelId), e2=avgE('Genap',kid,k.mapelId);
      if(e1&&e1.cnt){g+=e1.sum;gc+=e1.cnt;} if(e2&&e2.cnt){p2+=e2.sum;pc+=e2.cnt;}
    });
    return {id:kid,nama:kNama[kid],ganjil:gc?Math.round(g/gc):0,genap:pc?Math.round(p2/pc):0};
  });
  var mpSeen={};
  kelasIds.forEach(function(kid){ kmByKelas[kid].forEach(function(k){ mpSeen[String(k.mapelId)]=1; }); });
  var mapelOut=Object.keys(mpSeen).map(function(mi){
    var g=0,gc=0,p2=0,pc=0;
    kelasIds.forEach(function(kid){
      var e1=avgE('Ganjil',kid,mi), e2=avgE('Genap',kid,mi);
      if(e1&&e1.cnt){g+=e1.sum;gc+=e1.cnt;} if(e2&&e2.cnt){p2+=e2.sum;pc+=e2.cnt;}
    });
    var M=L.mapel[mi]||{};
    return {id:mi,nama:M.nama||'-',urutan:urutM[mi]||99,ganjil:gc?Math.round(g/gc):0,genap:pc?Math.round(p2/pc):0};
  }).sort(function(a,b){ return a.urutan-b.urutan||String(a.nama).localeCompare(String(b.nama)); });
  /* Tren per guru: kelas-mapel yang diampu, Ganjil vs Genap */
  var guruAgg={};
  kelasIds.forEach(function(kid){
    kmByKelas[kid].forEach(function(k){
      if(!k.guruId) return;
      var gid=String(k.guruId);
      var g2=guruAgg[gid]=guruAgg[gid]||{items:[]};
      var a1=avgE('Ganjil',kid,k.mapelId), a2=avgE('Genap',kid,k.mapelId);
      var g1=(a1&&a1.cnt)?Math.round(a1.sum/a1.cnt):0, g2v=(a2&&a2.cnt)?Math.round(a2.sum/a2.cnt):0;
      if((g1>0||g2v>0)&&g2.items.length<12)
        g2.items.push({label:(L.kelas[kid]||{}).nama+' · '+((L.mapel[k.mapelId]||{}).nama||'-'),ganjil:g1,genap:g2v});
    });
  });
  var guruOut=Object.keys(guruAgg).map(function(gid){
    return {id:gid,nama:(L.userMap[gid]||{}).nama||'-',items:guruAgg[gid].items};
  }).sort(function(a,b){ return String(a.nama).localeCompare(String(b.nama)); });
  var out={success:true,ta:ta,generatedAt:now_(),kelas:kelasOut,mapel:mapelOut,guru:guruOut};
  try{ var s=JSON.stringify(out); if(s.length<98000) CacheService.getScriptCache().put(ck,s,90); }catch(e){}
  return out;
}
/* ---------- [v4.3] DETAIL SATU SISWA (drill-down analitik) ---------- */
function apiGetDetailSiswa(p){
  var u=auth_(p);
  var ta=String(p.ta||taAktif_()), sid=String(p.siswaId||'');
  var L=lookups_();
  var sw=L.siswa[sid];
  if(!sw) return {success:false,message:'Siswa tidak ditemukan.'};
  if(!canViewStudent_(u,sid,ta,L)) return {success:false,message:'Anda tidak memiliki akses ke siswa ini.'};
  var kid=String(sw.kelas||'');
  if(String(ta)!==taAktif_()){ try{ kid=String(kelasOf_(sid,ta)||kid); }catch(e){} }
  var kelasNama=(L.kelas[kid]||{}).nama||'-';
  var bySem={}, i;
  var d=dataVals_('Nilai',ta);
  for(i=1;i<d.length;i++){
    var r=d[i];
    if(String(r[1])!==sid||String(r[5])!==String(ta)) continue;
    var semX=String(r[4]);
    if(semX!=='Ganjil'&&semX!=='Genap') continue;
    var na=Number(r[9])||0;
    (bySem[semX]=bySem[semX]||[]).push({mapelId:String(r[2]),nama:(L.mapel[String(r[2])]||{}).nama||'-',
      akhir:na>0?Math.round(na):0,kkm:kkmFast_(kid,String(r[2])),predikat:String(r[10]||'')});
  }
  var abs={}, ad=dataVals_('AbsensiRekap',ta);
  for(i=1;i<ad.length;i++){
    var a=ad[i];
    if(String(a[1])!==sid||String(a[4])!==String(ta)) continue;
    abs[String(a[3])]={hadir:Number(a[5])||0,sakit:Number(a[6])||0,izin:Number(a[7])||0,alpa:Number(a[8])||0};
  }
  ['Ganjil','Genap'].forEach(function(sm){
    (bySem[sm]||[]).sort(function(a,b){ return String(a.nama).localeCompare(String(b.nama)); });
  });
  var alpaMin=Math.max(1,Number(cfg_('AlpaRisiko'))||5);
  return {success:true,ta:ta,
    siswa:{id:sid,nis:sw.nis,nisn:sw.nisn,nama:sw.nama,kelas:kelasNama,jk:sw.jk},
    nilai:{Ganjil:bySem.Ganjil||[],Genap:bySem.Genap||[]},
    absensi:abs,alpaAmbang:alpaMin};
}

/* ================= [v4.4] PORTAL ORANG TUA/SISWA ================= */
/* Cari semua akun aktif Orang Tua/Siswa yang tertaut ke satu siswa */
function ortuUidsOf_(siswaId, ud){
  var out=[];
  ud=ud||read_('Users');
  for(var i=1;i<ud.length;i++)
    if((String(ud[i][4])==='Orang Tua'||String(ud[i][4])==='Siswa')&&String(ud[i][5]||'')===String(siswaId)&&String(ud[i][6]||'')==='Aktif')
      out.push({id:String(ud[i][0]),email:String(ud[i][2]||''),nama:String(ud[i][1]||'')});
  return out;
}
/* Notifikasi "rapor siap" saat kelas ditandai Final — dipanggil apiSetRaporStatus.
   Hormati Config NotifOrtuAktif + preferensi per pengguna (NotifPref) + kuota email. */
function notifRaporSiap_(kelasId, sem, ta){
  if(String(cfg_('NotifOrtuAktif')||'Ya')!=='Ya') return 0;
  var L=lookups_();
  var roster=rosterOf_(L,kelasId,ta);
  if(!roster.length) return 0;
  var kn=(L.kelas[String(kelasId)]||{}).nama||'-';
  var sek=String(cfg_('NamaSekolah')||'E-Rapor');
  var ud=read_('Users'), rows=[], n=0;
  roster.forEach(function(s){
    var nama=String(s.nama||('siswa '+s.nis));
    ortuUidsOf_(s.id, ud).forEach(function(ou){
      var pf=notifPrefOf_(ou.id);
      if(pf.pengingat===false) return;
      rows.push([ou.id,'rapor','Rapor siap — '+nama,
        'Rapor '+nama+' ('+kn+') semester '+sem+' TA '+ta+' telah ditandai siap oleh wali kelas. Buka menu Rapor Saya untuk melihat, mencetak, dan mengonfirmasi penerimaan.','raporsaya']);
      n++;
      if(pf.email!==false&&ou.email)
        mailSend_(ou.email,'[E-Rapor] Rapor siap — '+nama,
          'Assalamualaikum '+ou.nama+',\n\nRapor '+nama+' ('+kn+') semester '+sem+' tahun ajaran '+ta+' telah ditandai SIAP oleh wali kelas.\n\nSilakan masuk ke aplikasi E-Rapor, buka menu "Rapor Saya" untuk melihat dan mencetak rapor, lalu klik Konfirmasi Terima Rapor.\n\nPesan otomatis — '+sek+' — '+now_());
    });
  });
  notifPushMany_(rows);
  return n;
}
/* 1) Ringkasan portal: identitas anak + status rapor per semester + status konfirmasi terima */
function apiPortalSaya(p){
  var u=auth_(p);
  if(!canW_(u,'portal')) return {success:false,message:'Anda tidak memiliki hak akses ke Portal Rapor Saya.'};
  var ta=String(p.ta||taAktif_()), sid=String(u.siswaId||'');
  if(!sid) return {success:true,ta:ta,siswa:null};
  var L=lookups_(), sw=L.siswa[sid];
  if(!sw) return {success:true,ta:ta,siswa:null};
  var kid=String(sw.kelas||'');
  if(String(ta)!==taAktif_()){ try{ kid=String(kelasOf_(sid,ta)||kid); }catch(e){} }
  var st={}, i;
  var rd=read_('RaporStatus');
  for(i=1;i<rd.length;i++) if(String(rd[i][1])===kid&&String(rd[i][3])===ta) st[String(rd[i][2])]=String(rd[i][4]);
  var ter={};
  var rt=read_('RaporTerima');
  for(i=1;i<rt.length;i++) if(String(rt[i][1])===sid&&String(rt[i][3])===ta) ter[String(rt[i][2])]={tanggal:String(rt[i][4]||''),komentar:String(rt[i][5]||'')};
  return {success:true,ta:ta,semAktif:semAktif_(),
    siswa:{id:sid,nis:sw.nis,nisn:sw.nisn,nama:sw.nama,kelasNama:(L.kelas[kid]||{}).nama||'-',jk:sw.jk},
    statusRapor:{Ganjil:String(st.Ganjil||'Draft'),Genap:String(st.Genap||'Draft')},
    terima:ter};
}
/* 2) Konfirmasi penerimaan rapor oleh orang tua/siswa (satu baris per siswa+semester+TA) */
function apiKonfirmasiRapor(p){
  var u=auth_(p);
  if(!canW_(u,'portal')) return {success:false,message:'Anda tidak memiliki hak akses untuk mengonfirmasi penerimaan rapor.'};
  var sem=String(p.semester||''), ta=String(p.ta||taAktif_());
  if(sem!=='Ganjil'&&sem!=='Genap') return {success:false,message:'Semester tidak valid.'};
  var sid=String(u.siswaId||'');
  if(!sid) return {success:false,message:'Akun belum tertaut ke data siswa.'};
  var L=lookups_(), sw=L.siswa[sid];
  if(!sw) return {success:false,message:'Data siswa tidak ditemukan.'};
  var komentar=String(p.komentar||'').trim().slice(0,300);
  return lock_(function(){
    var d=read_('RaporTerima');
    for(var i=1;i<d.length;i++) if(String(d[i][1])===sid&&String(d[i][2])===sem&&String(d[i][3])===ta){
      setRange_('RaporTerima',i+1,5,[now_(),komentar,String(u.id)]);
      audit_(u,'Rapor','Konfirmasi Terima Rapor',(sw.nama||sid)+' — '+sem+' '+ta,'(sudah ada)',komentar||'(tanpa komentar)','pembaruan');
      notifWaliTerima_(L,sw,sem,ta,false);
      return {success:true,message:'Konfirmasi diperbarui. Terima kasih.'};
    }
    append_('RaporTerima',[nextId_('RaporTerima'),sid,sem,ta,now_(),komentar,String(u.id)]);
    audit_(u,'Rapor','Konfirmasi Terima Rapor',(sw.nama||sid)+' — '+sem+' '+ta,'',komentar||'(tanpa komentar)','');
    notifWaliTerima_(L,sw,sem,ta,true);
    return {success:true,message:'Konfirmasi penerimaan rapor tercatat. Terima kasih.'};
  });
}
/* Helper: kabari wali kelas saat ada konfirmasi masuk (tipe 'terima', tautan ke Validasi) */
function notifWaliTerima_(L,sw,sem,ta,baru){
  try{
    var K=L.kelas[String(sw.kelas||'')]||{};
    var waliId=String(K.wali||'');
    if(!waliId) return;
    notifPush_(waliId,'terima',(baru?'Konfirmasi terima rapor':'Konfirmasi diperbarui')+' — '+(sw.nama||'siswa'),
      'Orang tua/siswa '+(baru?'mengonfirmasi penerimaan':'memperbarui konfirmasi')+' rapor '+(sw.nama||'')+' ('+(K.nama||'-')+') semester '+sem+' TA '+ta+'.','validasi');
  }catch(e){}
}
/* 3) Rekap konfirmasi per kelas untuk wali kelas/admin — dasar pengingat WhatsApp manual */
function apiStatusTerima(p){
  var u=auth_(p), L=lookups_();
  var ta=String(p.ta||taAktif_()), sem=String(p.semester||semAktif_()), kelasId=String(p.kelasId||'');
  if(!kelasId) return {success:false,message:'Pilih kelas dahulu.'};
  if(!canViewClass_(u,kelasId,ta,L)) return {success:false,message:'Anda tidak memiliki akses ke kelas ini.'};
  var roster=rosterOf_(L,kelasId,ta), ter={};
  var rt=read_('RaporTerima');
  for(var i=1;i<rt.length;i++){
    if(String(rt[i][2])!==sem||String(rt[i][3])!==ta) continue;
    ter[String(rt[i][1])]={tanggal:String(rt[i][4]||''),komentar:String(rt[i][5]||'')};
  }
  var st='Draft';
  var rd=read_('RaporStatus');
  for(i=1;i<rd.length;i++) if(String(rd[i][1])===kelasId&&String(rd[i][2])===sem&&String(rd[i][3])===ta){ st=String(rd[i][4]); break; }
  var items=roster.map(function(s){
    var sw=L.siswa[String(s.id)]||{}; /* [v4.4] data orang tua dari Siswa (roster hanya id/nis/nama) */
    return {id:String(s.id),nis:String(s.nis||sw.nis||''),nama:String(s.nama||sw.nama||''),ortuNama:String(sw.ortuNama||''),ortuHp:String(sw.ortuHp||''),terima:ter[String(s.id)]||null};
  });
  var nOk=0; items.forEach(function(x){ if(x.terima) nOk++; });
  return {success:true,kelasNama:(L.kelas[kelasId]||{}).nama||'-',sem:sem,ta:ta,statusRapor:st,total:items.length,ok:nOk,items:items};
}

/* ---------- VALIDASI KELENGKAPAN RAPOR ---------- */
function apiValidasiRapor(p){
  var u=auth_(p);
  var ta=String(p.ta||taAktif_()), sem=String(p.semester||semAktif_()), kelasId=String(p.kelasId||'');
  if(!kelasId) return {success:false,message:'Pilih kelas dahulu.'};
  if(!canViewClass_(u,kelasId,ta)) return {success:false,message:'Anda tidak memiliki akses ke kelas ini.'};
  var L=lookups_();
  var roster=rosterOf_(L,kelasId,ta), N=roster.length;
  if(!N) return {success:false,message:'Kelas ini belum memiliki siswa aktif.'};
  var km=L.kelasMapel.filter(function(k){ return String(k.kelasId)===kelasId; })
    .sort(function(a,b){ return (a.urutan-b.urutan)||String(a.id).localeCompare(String(b.id)); });
  var sidNama={}, rosterIds={};
  roster.forEach(function(s){ sidNama[s.id]=s.nama; rosterIds[s.id]=1; });
  /* Nilai & deskripsi per mapel */
  var byM={}, i;
  km.forEach(function(k){
    var M=L.mapel[k.mapelId]||{};
    byM[String(k.mapelId)]={id:String(k.mapelId),nama:M.nama||'-',guru:(L.userMap[k.guruId]||{}).nama||'-',
      expected:N,filled:0,missing:0,deskKosong:0,tpKosong:tpListOf_(kelasId,k.mapelId,sem,ta).length===0?1:0};
  });
  var perS={};
  roster.forEach(function(s){ perS[s.id]={mapelKosong:[],deskripsiKosong:[],siap:true}; });
  var avgS={};
  var d=dataVals_('Nilai',ta);
  for(i=1;i<d.length;i++){
    var r=d[i];
    if(String(r[3])!==kelasId||String(r[4])!==sem||String(r[5])!==ta) continue;
    var sid=String(r[1]), mi=String(r[2]);
    if(!rosterIds[sid]) continue;
    var na=Number(r[9])||0, de=String(r[11]||'');
    if(na>0){ var av=avgS[sid]=avgS[sid]||{s:0,c:0}; av.s+=na; av.c++; }
    var b=byM[mi];
    if(b&&na>0) b.filled++;
    if(na<=0){ if(b) b.missing++; if(perS[sid]){ perS[sid].mapelKosong.push((L.mapel[mi]||{}).nama||'-'); } }
    else if(!de&&perS[sid]){ perS[sid].deskripsiKosong.push((L.mapel[mi]||{}).nama||'-'); if(b) b.deskKosong++; }
  }
  /* Absensi */
  var absAda={}, ad=dataVals_('AbsensiRekap',ta);
  for(i=1;i<ad.length;i++){
    var a=ad[i];
    if(String(a[2])===kelasId&&String(a[3])===sem&&String(a[4])===ta) absAda[String(a[1])]=1;
  }
  /* RaporLain per kategori */
  var katAda={ekskul:{},prestasi:{},kepribadian:{},catatanWali:{},keputusan:{}};
  var ld=dataVals_('RaporLain',ta);
  for(i=1;i<ld.length;i++){
    var x=ld[i];
    if(String(x[2])!==sem||String(x[3])!==ta) continue;
    var s3=String(x[1]), k4=String(x[4]);
    if(!rosterIds[s3]) continue;
    if(katAda[k4]){
      if(k4==='catatanWali'||k4==='keputusan'){ if(String(x[6]||'')!=='') katAda[k4][s3]=1; }
      else katAda[k4][s3]=1;
    }
  }
  /* Program Khas aktif untuk tingkat kelas */
  var tingkat=String((L.kelas[kelasId]||{}).tingkat||'');
  var pkRows=[];
  PK_PROGRAMS.forEach(function(pr){
    if(!pkAktifForTingkat_(pr.kode,tingkat,sem,ta)) return;
    var ada={}, nd=dataVals_('PKNilai',ta);
    for(i=1;i<nd.length;i++){
      var pn=nd[i];
      if(String(pn[2])!==kelasId||String(pn[3])!==sem||String(pn[4])!==ta) continue;
      ada[String(pn[1])]=(ada[String(pn[1])]||0)+1;
    }
    var kurang=0;
    roster.forEach(function(s){ if(!ada[s.id]) kurang++; });
    pkRows.push({kode:pr.kode,nama:pr.nama,kurang:kurang,total:N});
  });
  /* [v4.3] Kriteria validasi dapat diatur Admin (Konfigurasi → Kriteria Validasi Rapor).
     Item "Tidak wajib" tidak lagi menghalangi status SIAP CETAK; ambang TP 0 = tidak diperiksa. */
  var wAbs=String(cfg_('ValidasiWajibAbsensi')||'Ya')!=='Tidak';
  var wEks=String(cfg_('ValidasiWajibEkskul')||'Ya')!=='Tidak';
  var wCat=String(cfg_('ValidasiWajibCatatanWali')||'Ya')!=='Tidak';
  var minTP=Math.min(100,Math.max(0,Number(cfg_('ValidasiMinTP'))||0));
  var tpExp={}, tpIdMapel={}, tpCnt={};
  if(minTP>0){
    km.forEach(function(k){
      var T=tpListOf_(kelasId,k.mapelId,sem,ta);
      if(T.length){ tpExp[String(k.mapelId)]=T.length; T.forEach(function(t){ tpIdMapel[t.id]=String(k.mapelId); }); }
    });
    if(Object.keys(tpExp).length){
      var tn=dataVals_('TPNilai',ta);
      for(var j=1;j<tn.length;j++){
        var q=tn[j], mid=tpIdMapel[String(q[2])];
        if(!mid||String(q[3])!==sem||String(q[4])!==String(ta)) continue;
        if(!rosterIds[String(q[1])]) continue;
        if(String(q[5]||'')!==''){
          var tk=String(q[1])+'|'+mid;
          tpCnt[tk]=(tpCnt[tk]||0)+1;
        }
      }
    }
  }
  /* Per-siswa: status siap cetak */
  var perSiswa=[], siapN=0;
  roster.forEach(function(s){
    var st=perS[s.id], kurang=[];
    if(st){
      if(st.mapelKosong.length) kurang.push('Nilai: '+st.mapelKosong.join(', '));
      if(st.deskripsiKosong.length) kurang.push('Deskripsi: '+st.deskripsiKosong.join(', '));
      if(!absAda[s.id]&&wAbs) kurang.push('Absensi');
      if(!katAda.ekskul[s.id]&&wEks) kurang.push('Ekstrakurikuler');
      if(!katAda.catatanWali[s.id]&&wCat) kurang.push('Catatan Wali');
      if(minTP>0){
        Object.keys(tpExp).forEach(function(mid){
          var got=tpCnt[s.id+'|'+mid]||0, pct=Math.round(got/tpExp[mid]*100);
          if(pct<minTP) kurang.push('TP '+((L.mapel[mid]||{}).nama||'-')+' ('+pct+'%)');
        });
      }
    }
    var siap=kurang.length===0;
    if(siap) siapN++;
    perSiswa.push({id:s.id,nis:s.nis,nama:s.nama,siap:siap,kurang:kurang});
  });
  var pct=Math.round(siapN/N*100);
  km.forEach(function(k){ var b=byM[String(k.mapelId)]; if(b) b.missing=Math.max(0,b.expected-b.filled); });
  /* [v4.1] Arsipkan snapshot verifikasi (QR) untuk siswa yang SIAP cetak —
     hanya menulis bila rata-rata/identitas berubah, jadi tanpa beban saat dipanggil ulang */
  var verStat=null;
  try{ verStat=verifyUpsert_(perSiswa, avgS, kelasId, sem, ta, u); }catch(e){ verStat=null; }
  return {success:true,kelasId:kelasId,kelasNama:(L.kelas[kelasId]||{}).nama||'-',sem:sem,ta:ta,total:N,
    verifikasi:verStat,
    kriteria:{minTP:minTP,absensi:wAbs,ekskul:wEks,catatanWali:wCat},
    mapel:Object.keys(byM).map(function(mi){ return byM[mi]; }),
    absensi:{ada:Object.keys(absAda).length,kurang:N-Object.keys(absAda).length},
    ekskul:{ada:Object.keys(katAda.ekskul).length,kurang:N-Object.keys(katAda.ekskul).length},
    prestasi:{ada:Object.keys(katAda.prestasi).length,kurang:N-Object.keys(katAda.prestasi).length},
    kepribadian:{ada:Object.keys(katAda.kepribadian).length,kurang:N-Object.keys(katAda.kepribadian).length},
    catatanWali:{ada:Object.keys(katAda.catatanWali).length,kurang:N-Object.keys(katAda.catatanWali).length},
    keputusan:{ada:Object.keys(katAda.keputusan).length,kurang:N-Object.keys(katAda.keputusan).length},
    pk:pkRows,perSiswa:perSiswa,
    ringkas:{siap:siapN,total:N,pct:pct},
    status:pct===100?'Siap Cetak':'Belum Siap'};
}

/* ---------- BACKUP & PEMULIHAN ---------- */
function backupFolder_(){
  var it=DriveApp.getFoldersByName('E-Rapor Backup');
  return it.hasNext()?it.next():DriveApp.createFolder('E-Rapor Backup');
}
function doBackupCore_(u, tipe){
  var stamp=now_().replace(/[: ]/g,'-');
  var base='E-Rapor Backup '+sanTA_(taAktif_())+' '+stamp;
  var nativeId='', xlsId='';
  try{
    var cp=DriveApp.getFileById(ss_().getId()).makeCopy(base, backupFolder_());
    nativeId=cp.getId();
    try{
      var xls=cp.getAs('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet').setName(base+'.xlsx');
      var xf=backupFolder_().createFile(xls);
      xlsId=xf.getId();
    }catch(e2){}
  }catch(e){}
  try{ append_('BackupIndex',[nextId_('BackupIndex'), now_(), tipe, taAktif_(), nativeId, xlsId, base, '']); }catch(e){}
  try{ pruneBackups_(); }catch(e){}
  log_(u,'Backup',tipe+(nativeId?' (native ok)':' (native gagal)')+(xlsId?' + Excel':''));
  return {nativeId:nativeId,xlsId:xlsId,name:base};
}
function pruneBackups_(){
  var keepN=Math.max(3,Number(cfg_('RetensiBackup'))||8);
  var d=read_('BackupIndex');
  var withNative=[], i;
  for(i=1;i<d.length;i++) if(String(d[i][4]||'')) withNative.push(i);
  var over=withNative.length-keepN;
  for(i=0;i<over;i++){
    var row=withNative[i];
    try{ DriveApp.getFileById(String(d[row][4])).setTrashed(true); }catch(e){}
    try{ if(String(d[row][5]||'')) DriveApp.getFileById(String(d[row][5])).setTrashed(true); }catch(e){}
  }
  if(over>0){
    var keepRows=[];
    var cutRow=withNative[over-1];
    for(i=1;i<d.length;i++) if(i>cutRow) keepRows.push(d[i]);
    rewriteSheet_('BackupIndex', keepRows);
  } else if(d.length>40){
    rewriteSheet_('BackupIndex', d.slice(d.length-40));
  }
}
function apiBackupRun(p){
  var u=auth_(p); need_(u,'backup');
  var res=doBackupCore_(u,'Manual');
  var msg='Backup lengkap dibuat di Google Drive: '+res.name;
  if(res.nativeId) msg+='. Salinan asli (dapat dipulihkan): https://drive.google.com/file/d/'+res.nativeId+'/view';
  if(res.xlsId) msg+='. Excel: https://drive.google.com/uc?export=download&id='+res.xlsId;
  return {success:true, message:msg, nativeId:res.nativeId, xlsId:res.xlsId};
}
function apiBackupExcel(p){
  var u=auth_(p); need_(u,'backup');
  var stamp=now_().replace(/[: ]/g,'-');
  var base='E-Rapor Excel '+sanTA_(taAktif_())+' '+stamp;
  var xlsId='';
  try{
    var cp=DriveApp.getFileById(ss_().getId()).makeCopy(base+' tmp', backupFolder_());
    var xls=cp.getAs('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet').setName(base+'.xlsx');
    var xf=backupFolder_().createFile(xls);
    xlsId=xf.getId();
    try{ cp.setTrashed(true); }catch(e){}
  }catch(e){ return {success:false,message:'Gagal membuat file Excel: '+e.message}; }
  log_(u,'Backup Excel',base);
  return {success:true, message:'File Excel dibuat.', url:'https://drive.google.com/uc?export=download&id='+xlsId, fileId:xlsId};
}
function apiBackupList(p){
  var u=auth_(p); need_(u,'backup');
  var d=read_('BackupIndex'), out=[];
  for(var i=d.length-1;i>=0&&out.length<30;i--){
    out.push({id:String(d[i][0]),tanggal:String(d[i][1]),tipe:String(d[i][2]),ta:String(d[i][3]),
      nativeId:String(d[i][4]||''),xlsId:String(d[i][5]||''),nama:String(d[i][6]||'')});
  }
  return {success:true, items:out,
    cfg:{aktif:String(cfg_('BackupAktif')||'Tidak'),hari:String(cfg_('BackupHari')||'0'),
      jam:String(cfg_('BackupJam')||'23'),frek:String(cfg_('BackupFrek')||'Mingguan'),retensi:String(cfg_('RetensiBackup')||'8')}};
}
function apiBackupSheets(p){
  var u=auth_(p); need_(u,'backup');
  var fid=String(p.fileId||'');
  if(!fid) return {success:false,message:'Backup tidak dipilih.'};
  var bss;
  try{ bss=SpreadsheetApp.openById(fid); }catch(e){ return {success:false,message:'File backup tidak dapat dibuka: '+e.message}; }
  var sheets=bss.getSheets().map(function(sh){
    return {name:sh.getName(),rows:Math.max(0,sh.getLastRow()-1),
      standar:!!HEADERS[sh.getName()]};
  });
  return {success:true, sheets:sheets, nama:bss.getName()};
}
function apiBackupRestore(p){
  var u=auth_(p); need_(u,'backup');
  if(String(p.confirm||'')!=='PULIHKAN') return {success:false,message:'Ketik PULIHKAN pada kotak konfirmasi untuk melanjutkan.'};
  var fid=String(p.fileId||''), want=(p.sheets||[]).map(function(s){return String(s);});
  if(!fid||!want.length) return {success:false,message:'Pilih backup dan sheet yang akan dipulihkan.'};
  var bss;
  try{ bss=SpreadsheetApp.openById(fid); }catch(e){ return {success:false,message:'File backup tidak dapat dibuka: '+e.message}; }
  /* pengaman: backup otomatis sebelum menimpa */
  var pre=doBackupCore_(u,'Pra-Pemulihan');
  var hasil=[];
  want.forEach(function(nm){
    if(!HEADERS[nm]){ hasil.push(nm+': dilewati (bukan sheet aplikasi standar)'); return; }
    var sh=bss.getSheetByName(nm);
    if(!sh){ hasil.push(nm+': tidak ada di backup'); return; }
    var lr=sh.getLastRow(), lc=sh.getLastColumn();
    if(lr<1){ hasil.push(nm+': kosong'); return; }
    var v=sh.getRange(1,1,lr,Math.max(1,lc)).getValues();
    rewriteSheet_(nm, v.slice(1));
    hasil.push(nm+': '+(lr-1)+' baris dipulihkan');
  });
  _rc={};_dc={};_lk=null;_cm=null;
  try{ CacheService.getScriptCache().put('dash_v2_ver',String(new Date().getTime()),21600); }catch(e){}
  audit_(u,'Sistem','Pulihkan Backup',bss.getName(),'','',hasil.join('; ').slice(0,900));
  log_(u,'Pulihkan Backup',hasil.join(' | ').slice(0,300));
  return {success:true, message:'Pemulihan selesai — '+hasil.join(' • '), praBackup:pre.name};
}
function apiBackupSetup(p){
  var u=auth_(p); need_(u,'backup');
  var aktif=String(p.aktif||'')==='Ya';
  var frek=(String(p.frek)==='Harian')?'Harian':'Mingguan'; /* [v4.3] */
  var hari=Math.min(6,Math.max(0,Number(p.hari)||0));
  var jam=Math.min(23,Math.max(0,Number(p.jam)||23));
  ScriptApp.getProjectTriggers().forEach(function(t){ if(t.getHandlerFunction()==='backupTick_') ScriptApp.deleteTrigger(t); });
  if(aktif){
    if(frek==='Harian'){
      ScriptApp.newTrigger('backupTick_').timeBased().everyDays(1).atHour(jam).create();
    } else {
      var WD=[ScriptApp.WeekDay.SUNDAY,ScriptApp.WeekDay.MONDAY,ScriptApp.WeekDay.TUESDAY,ScriptApp.WeekDay.WEDNESDAY,ScriptApp.WeekDay.THURSDAY,ScriptApp.WeekDay.FRIDAY,ScriptApp.WeekDay.SATURDAY];
      ScriptApp.newTrigger('backupTick_').timeBased().onWeekDay(WD[hari]).atHour(jam).create();
    }
  }
  setCfg_('BackupAktif',aktif?'Ya':'Tidak');
  setCfg_('BackupFrek',frek);
  setCfg_('BackupHari',String(hari));
  setCfg_('BackupJam',String(jam));
  if(p.retensi!==undefined){ var rn=Math.min(30,Math.max(3,Number(p.retensi)||8)); setCfg_('RetensiBackup',String(rn)); }
  log_(u,'Trigger Backup',(aktif?(frek.toLowerCase()+', '+(frek==='Harian'?'setiap hari':'hari-'+hari)+' jam '+jam):'dimatikan'));
  return {success:true, message:aktif?('Backup otomatis '+frek.toUpperCase()+' aktif — '+(frek==='Harian'?'setiap hari':(['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'][hari]))+' pukul '+jam+':00.'):'Backup otomatis dimatikan.'};
}
function backupTick_(){
  try{
    if(String(cfg_('BackupAktif')||'Tidak')!=='Ya') return;
    var frek=String(cfg_('BackupFrek')||'Mingguan');
    var res=doBackupCore_(null,'Otomatis '+frek);
    /* [v4.3] laporkan hasil backup otomatis ke semua Admin (notif dalam aplikasi) */
    var okb=!!res.nativeId;
    var rows=[], ud=read_('Users');
    for(var i=1;i<ud.length;i++) if(String(ud[i][4])==='Admin'&&String(ud[i][6]||'')==='Aktif')
      rows.push([String(ud[i][0]),'sistem',okb?'Backup otomatis berhasil':'Backup otomatis GAGAL',
        okb?('Salinan dibuat: '+res.name):('Backup otomatis gagal dibuat. Periksa kuota/koneksi Drive lalu buat backup manual dari menu Backup & Pemulihan.'),'backup']);
    notifPushMany_(rows);
  }catch(e){
    try{
      var rows2=[], ud2=read_('Users');
      for(var j=1;j<ud2.length;j++) if(String(ud2[j][4])==='Admin'&&String(ud2[j][6]||'')==='Aktif')
        rows2.push([String(ud2[j][0]),'sistem','Backup otomatis GAGAL','Error: '+String(e).slice(0,180),'backup']);
      notifPushMany_(rows2);
    }catch(e2){}
  }
}
/* [v4.3] Pratinjau pemulihan: bandingkan isi backup vs data sekarang sebelum menimpa.
   Untuk sheet ber-kolom ID dihitung juga ID yang akan KEMBALI (ada di backup, tidak di data)
   dan ID yang akan HILANG (ada di data, tidak di backup). */
function apiBackupPreview(p){
  var u=auth_(p); need_(u,'backup');
  var fid=String(p.fileId||'');
  if(!fid) return {success:false,message:'Backup tidak dipilih.'};
  var bss;
  try{ bss=SpreadsheetApp.openById(fid); }catch(e){ return {success:false,message:'File backup tidak dapat dibuka: '+e.message}; }
  var HAS_ID={Users:1,Kelas:1,Mapel:1,KelasMapel:1,Siswa:1,Nilai:1,TP:1,TPNilai:1,AbsensiRekap:1,RaporLain:1,RaporStatus:1};
  var out=[];
  bss.getSheets().forEach(function(sh){
    var nm=sh.getName();
    if(!HEADERS[nm]) return;
    var lr=sh.getLastRow();
    var bRows=Math.max(0,lr-1);
    var cur=read_(nm);
    var cRows=Math.max(0,cur.length-1);
    var item={sheet:nm,backup:bRows,sekarang:cRows,tambah:-1,hilang:-1};
    if(HAS_ID[nm]&&lr>1&&cur.length>1){
      var bIds={},cIds={},i;
      var v=sh.getRange(2,1,Math.min(lr-1,5000),1).getValues();
      for(i=0;i<v.length;i++){ var idb=String(v[i][0]==null?'':v[i][0]).trim(); if(idb) bIds[idb]=1; }
      for(i=1;i<cur.length;i++){ var idc=String(cur[i][0]==null?'':cur[i][0]).trim(); if(idc) cIds[idc]=1; }
      var tambah=0,hilang=0;
      Object.keys(bIds).forEach(function(x){ if(!cIds[x]) tambah++; });
      Object.keys(cIds).forEach(function(x){ if(!bIds[x]) hilang++; });
      item.tambah=tambah; item.hilang=hilang;
    }
    out.push(item);
  });
  return {success:true,nama:bss.getName(),items:out};
}
/* Versi lama dipertahankan agar skrip lama tidak rusak */
function apiBackupLegacy_(u){ return doBackupCore_(u,'Manual'); }

/* ================= [v4.1] VERIFIKASI QR RAPOR ================= */
function escHtml_(s){
  return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
/* Token deterministik 12 karakter — siswa yang sama + semester yang sama
   selalu menghasilkan token yang sama, sehingga validasi ulang tidak menumpuk baris. */
function verifyToken_(sid, sem, ta){
  var b=Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(sid)+'|'+String(sem)+'|'+String(ta)+'|'+APP_SECRET, Utilities.Charset.UTF_8);
  var out='';
  for(var i=0;i<b.length&&out.length<12;i++){ var v=(b[i]+256)%256; out+=(v<16?'0':'')+v.toString(16); }
  return out.toUpperCase();
}
function verifikasiUrl_(){
  var u=String(cfg_('VerifikasiUrl')||'');
  if(u) return u;
  try{ u=ScriptApp.getService().getUrl(); }catch(e){ u=''; }
  if(u){ try{ setCfg_('VerifikasiUrl',u); }catch(e2){} }
  return u;
}
/* Dilampirkan ke payload getRapor — hanya bila token siswa memang terarsip (sudah lolos validasi) */
function verifyInfo_(sid, sem, ta, config){
  try{
    if(String((config||configMap_())['QRVerifikasiAktif']||'Ya')==='Tidak') return null;
    var tok=verifyToken_(sid,sem,ta), vd=read_('Verify');
    for(var i=1;i<vd.length;i++){
      if(String(vd[i][1]).toUpperCase()===tok)
        return {token:tok, url:verifikasiUrl_(), waktu:String(vd[i][10]||'')};
    }
  }catch(e){}
  return null;
}
function verifyUpsert_(perSiswa, avgS, kelasId, sem, ta, u){
  if(String(cfg_('QRVerifikasiAktif')||'Ya')==='Tidak') return null;
  var L=lookups_(), kelasNama=(L.kelas[String(kelasId)]||{}).nama||'-';
  var vd=read_('Verify'), idx={};
  for(var i=1;i<vd.length;i++) idx[String(vd[i][1])]=i;
  var add=[], created=0, updated=0, nid=nextId_('Verify'), now=now_(), ok=0;
  perSiswa.forEach(function(ps){
    if(!ps.siap) return;
    ok++;
    var tok=verifyToken_(ps.id, sem, ta);
    var av=avgS[ps.id], rata=(av&&av.c)?Math.round(av.s/av.c):0;
    var nisn=(L.siswa[ps.id]||{}).nisn||'';
    var ri=idx[tok];
    if(ri){
      if(String(vd[ri][9])!==String(rata)){ setRange_('Verify', ri+1, 10, [rata]); updated++; }
      if(String(vd[ri][5])!==String(ps.nama||'')||String(vd[ri][6])!==String(kelasNama))
        setRange_('Verify', ri+1, 6, [String(ps.nama||''), String(kelasNama)]);
      return;
    }
    add.push([nid++, tok, String(ps.id), String(ps.nis||''), String(nisn), String(ps.nama||''), String(kelasNama), String(sem), String(ta), rata, now, u?String(u.nama||''):'Sistem']);
    created++;
  });
  if(add.length) appendMany_('Verify', add);
  return {siap:ok, dibuat:created, diperbarui:updated};
}
/* Halaman publik hasil pemindaian QR — dipanggil doGet saat ada parameter ?v=TOKEN */
function verifyPage_(tok){
  tok=String(tok||'').trim().toUpperCase();
  var sekolah='', found=null;
  var aktif=String(cfg_('QRVerifikasiAktif')||'Ya')!=='Tidak';
  try{ sekolah=String(cfg_('NamaSekolah')||''); }catch(e){}
  if(aktif&&tok){
    try{
      var vd=read_('Verify');
      for(var i=1;i<vd.length;i++) if(String(vd[i][1]).toUpperCase()===tok){ found=vd[i]; break; }
    }catch(e){}
  }
  var vUrl=verifikasiUrl_();
  var head, body, boxCls='bad';
  if(!aktif){
    head='<span style="color:#b7791f">VERIFIKASI DINONAKTIFKAN</span>';
    body='<p>Sekolah menonaktifkan layanan verifikasi QR. Silakan hubungi kantor sekolah untuk konfirmasi keaslian rapor.</p>';
  } else if(found){
    head='<span style="color:#1a7f37">RAPOR TERVERIFIKASI (SAH)</span>';
    boxCls='ok';
    function rw(k,v){ return '<tr><td class="k">'+escHtml_(k)+'</td><td><b>'+escHtml_(v)+'</b></td></tr>'; }
    body='<table>'
      +rw('Nama Siswa',found[5]||'-')
      +rw('NIS / NISN',(found[3]||'-')+' / '+(found[4]||'-'))
      +rw('Kelas',found[6]||'-')
      +rw('Semester',(found[7]||'-')+' — TA '+(found[8]||'-'))
      +rw('Rata-rata Nilai',found[9]!==''&&found[9]!==undefined?found[9]:'-')
      +rw('Divalidasi',(found[10]||'-')+' oleh '+(found[11]||'-'))
      +'</table>'
      +'<div class="'+boxCls+'">Data di atas sesuai arsip sekolah pada tanggal validasi. Rapor yang memuat kode ini SAH diterbitkan oleh sekolah.</div>';
  } else {
    head='<span style="color:#c0392b">KODE TIDAK DITEMUKAN</span>';
    body='<p>Kode verifikasi <b>'+escHtml_(tok||'-')+'</b> tidak terdaftar di arsip sekolah. Rapor ini <b>berpotensi palsu</b>, atau datanya diperbarui setelah dicetak — silakan hubungi sekolah untuk validasi ulang.</p>';
    body+='<div class="'+boxCls+'">Jangan terima rapor tanpa konfirmasi sekolah.</div>';
  }
  var html='<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><title>Verifikasi Rapor</title>'
    +'<style>body{font-family:Arial,Helvetica,sans-serif;background:#f0f2f5;margin:0;padding:24px 12px}'
    +'.card{max-width:440px;margin:0 auto;background:#fff;border-radius:14px;box-shadow:0 6px 24px rgba(0,0,0,.08);padding:26px 24px}'
    +'h1{font-size:16px;margin:0 0 4px;color:#333;text-align:center}'
    +'.sub{text-align:center;color:#888;font-size:12px;margin-bottom:18px}'
    +'.st{font-size:18px;font-weight:bold;text-align:center;margin:8px 0 16px}'
    +'table{width:100%;border-collapse:collapse;font-size:13.5px}'
    +'td{padding:7px 4px;border-bottom:1px solid #f0f0f0;vertical-align:top}'
    +'td.k{color:#777;width:40%}'
    +'.ok{background:#eefaf0;border:1px solid #bfe8c8;color:#1a7f37;border-radius:9px;padding:10px 12px;font-size:12.5px;margin-top:14px}'
    +'.bad{background:#fdf0ef;border:1px solid #f2c4c0;color:#c0392b;border-radius:9px;padding:10px 12px;font-size:12.5px;margin-top:14px}'
    +'.foot{text-align:center;color:#aaa;font-size:11px;margin-top:18px;word-break:break-all}</style></head><body>'
    +'<div class="card"><h1>'+escHtml_(sekolah||'Verifikasi Rapor Digital')+'</h1>'
    +'<div class="sub">Pemeriksaan Keaslian Rapor — E-Rapor Digital</div><div class="st">'+head+'</div>'+body
    +'<div class="foot">Kode: '+escHtml_(tok||'-')+(vUrl?'<br>'+escHtml_(vUrl):'')+'</div></div></body></html>';
  return HtmlService.createHtmlOutput(html).setTitle('Verifikasi Rapor');
}

/* ================= [v4.1] PENGUMUMAN SEKOLAH ================= */
function apiPengumumanKirim(p){
  var u=auth_(p); need_(u,'config');
  var judul=String(p.judul||'').trim(), pesan=String(p.pesan||'').trim();
  if(!judul) return {success:false,message:'Judul pengumuman wajib diisi.'};
  if(!pesan) return {success:false,message:'Isi pengumuman wajib diisi.'};
  if(String(judul).length>120) judul=judul.slice(0,120);
  if(String(pesan).length>800) pesan=pesan.slice(0,800);
  /* [v4.7] Pengumuman dapat dikirim ke SEMUA pengguna atau pengguna TERTENTU */
  var targetUsers=Array.isArray(p.targetUsers)?p.targetUsers:[];
  var targetAll=(!targetUsers.length)||p.targetAll===true;
  var targetSet={};
  if(!targetAll){
    targetUsers.forEach(function(uid){ targetSet[String(uid)]=1; });
  }
  var us=read_('Users'), rows=[];
  for(var i=1;i<us.length;i++){
    if(String(us[i][6])!=='Aktif') continue;
    if(!targetAll && !targetSet[String(us[i][0])]) continue;
    rows.push([String(us[i][0]),'pengumuman',judul,pesan,String(p.link||'dashboard')]);
  }
  notifPushMany_(rows);
  var ketTarget=targetAll?' (semua pengguna)':' ('+rows.length+' pengguna tertentu)';
  audit_(u,'Sistem','Kirim Pengumuman',judul,'','',pesan.slice(0,300)+' — '+rows.length+' penerima'+ketTarget);
  log_(u,'Pengumuman',judul+' ('+rows.length+' penerima'+ketTarget+')');
  return {success:true,message:'Pengumuman terkirim ke '+rows.length+' pengguna '+(targetAll?'aktif.':'terpilih.')};
}
/* Pengumuman terbaru (global) — dibaca saat bootstrap/getUpdates */
function pengumumanLatest_(){
  var d=read_('Notif');
  for(var i=d.length-1;i>=0;i--) if(String(d[i][2])==='pengumuman')
    return {id:String(d[i][0]),judul:String(d[i][3]),pesan:String(d[i][4]),link:String(d[i][5]||'dashboard'),waktu:String(d[i][6])};
  return null;
}

/* ================= [v4.1] PERIKSA KUALITAS DATA ================= */
function apiCekData(p){
  var u=auth_(p); need_(u,'master');
  var L=lookups_(), issues=[], ta=taAktif_(), sem=semAktif_(), i;
  function add(level,tipe,pesan,jumlah,sampel){ issues.push({level:level,tipe:tipe,pesan:pesan,jumlah:jumlah||0,sampel:(sampel||[]).slice(0,5)}); }
  function dups(map,label,fmt){
    var names=[];
    Object.keys(map).forEach(function(k){ if(map[k].length>1) names.push(fmt?fmt(k,map[k]):(k+' → '+map[k].join(', '))); });
    if(names.length) add('error',label+' duplikat','Terdapat '+names.length+' nilai '+label.toLowerCase()+' yang dipakai lebih dari seharusnya.',names.length,names);
  }
  /* --- Siswa --- */
  var sw=read_('Siswa'), nisMap={}, nisnMap={};
  var nisKosong=[], nisnKosong=[], tanpaKelas=[], kelasGhost=[], ortuHpKosong=[];
  for(i=1;i<sw.length;i++){
    var r=sw[i], nm=String(r[3]||('ID '+r[0]));
    var nis=String(r[1]||'').trim(), nisn=String(r[2]||'').trim();
    if(nis){ (nisMap[nis]=nisMap[nis]||[]).push(nm); } else nisKosong.push(nm);
    if(nisn){ (nisnMap[nisn]=nisnMap[nisn]||[]).push(nm); } else nisnKosong.push(nm);
    if(String(r[9])==='Aktif'){
      var kid=String(r[4]||'');
      if(!kid) tanpaKelas.push(nm);
      else if(!L.kelas[kid]) kelasGhost.push(nm+' (KelasID '+kid+')');
      if(!String(r[8]||'').trim()) ortuHpKosong.push(nm);
    }
  }
  dups(nisMap,'NIS'); dups(nisnMap,'NISN');
  if(nisKosong.length) add('warn','NIS kosong',nisKosong.length+' siswa belum memiliki NIS.',nisKosong.length,nisKosong);
  if(nisnKosong.length) add('warn','NISN kosong',nisnKosong.length+' siswa belum memiliki NISN.',nisnKosong.length,nisnKosong);
  if(tanpaKelas.length) add('error','Siswa tanpa kelas','Siswa aktif belum ditempatkan pada kelas mana pun.',tanpaKelas.length,tanpaKelas);
  if(kelasGhost.length) add('error','Kelas tidak dikenal','KelasID siswa tidak ada di Data Kelas — referensi rusak.',kelasGhost.length,kelasGhost);
  if(ortuHpKosong.length) add('warn','HP orang tua kosong','Notifikasi WhatsApp ke orang tua tidak dapat dikirim untuk siswa ini.',ortuHpKosong.length,ortuHpKosong);
  /* --- Kelas & pembagian mapel --- */
  var kd=read_('Kelas'), tanpaWali=[];
  for(i=1;i<kd.length;i++){
    var wl=String(kd[i][3]||'');
    if(!wl||!L.userMap[wl]) tanpaWali.push(String(kd[i][1]||('ID '+kd[i][0])));
  }
  if(tanpaWali.length) add('warn','Kelas tanpa wali','Kelas belum memiliki wali kelas yang valid.',tanpaWali.length,tanpaWali);
  var kmDup={}, kmGuru=[], kmGhost=[], kmKkm=[];
  L.kelasMapel.forEach(function(k){
    var kn=(L.kelas[k.kelasId]||{}).nama||('KelasID '+k.kelasId), mn=(L.mapel[k.mapelId]||{}).nama;
    if(!mn){ kmGhost.push(kn+' → MapelID '+k.mapelId); return; }
    var key=String(k.kelasId)+'|'+String(k.mapelId);
    kmDup[key]=kmDup[key]||[]; kmDup[key].push(kn+' - '+mn);
    if(!String(k.guruId||'')||!L.userMap[k.guruId]) kmGuru.push(kn+' - '+mn);
    var kk=(k.kkm!==''&&k.kkm!=null)?Number(k.kkm)||0:0, mk=Number((L.mapel[k.mapelId]||{}).kkm)||0;
    if(!kk&&!mk) kmKkm.push(kn+' - '+mn);
  });
  var kmDupList=[];
  Object.keys(kmDup).forEach(function(k2){ if(kmDup[k2].length>1) kmDupList.push(kmDup[k2].join(' & ')); });
  if(kmDupList.length) add('error','Pembagian mapel ganda','Kelas yang sama memiliki mapel yang sama lebih dari satu kali — nilai bisa tertimpa.',kmDupList.length,kmDupList);
  if(kmGuru.length) add('warn','Mapel tanpa guru','Pembagian mapel belum menentukan guru pengampu.',kmGuru.length,kmGuru);
  if(kmGhost.length) add('error','Mapel tidak dikenal','Pembagian mengacu ke mapel yang sudah dihapus.',kmGhost.length,kmGhost);
  if(kmKkm.length) add('warn','KKM belum diatur','KKM tidak diatur di pembagian maupun di mapel (dianggap 70).',kmKkm.length,kmKkm);
  /* --- Pengguna --- */
  var us=read_('Users'), emailMap={}, linkMap={}, roleBad=[];
  for(i=1;i<us.length;i++){
    var em=String(us[i][2]||'').toLowerCase().trim();
    if(em){ (emailMap[em]=emailMap[em]||[]).push(String(us[i][1]||('ID '+us[i][0]))); }
    var sl=String(us[i][5]||'');
    if(sl){ (linkMap[sl]=linkMap[sl]||[]).push(String(us[i][1]||('ID '+us[i][0]))); }
    if(ROLES_ALL.indexOf(String(us[i][4]||''))<0) roleBad.push(String(us[i][1]||('ID '+us[i][0]))+' ('+(us[i][4]||'?')+')');
  }
  dups(emailMap,'Email'); dups(linkMap,'Akun untuk siswa yang sama');
  if(roleBad.length) add('error','Role tidak valid','Akun memiliki peran di luar daftar peran resmi.',roleBad.length,roleBad);
  /* --- Nilai semester aktif: rentang & referensi & deskripsi --- */
  var d=dataVals_('Nilai',ta), luar=[], niGhost=[], deskKosong=0;
  for(i=1;i<d.length;i++){
    var rn=d[i];
    if(String(rn[4])!==sem||String(rn[5])!==ta) continue;
    var rawv=String(rn[9]==null?'':rn[9]).trim();
    if(rawv!==''){
      var nv=Number(rawv);
      if(!isNaN(nv)&&(nv<0||nv>100)) luar.push('Nilai '+rawv+' (siswa ID '+rn[1]+', mapel ID '+rn[2]+')');
    }
    if(Number(rn[9])>0&&!String(rn[11]||'').trim()) deskKosong++;
    if(!L.siswa[String(rn[1])]) niGhost.push('Baris nilai → SiswaID '+rn[1]);
    else if(!L.mapel[String(rn[2])]) niGhost.push('Baris nilai → MapelID '+rn[2]);
  }
  if(luar.length) add('error','Nilai di luar rentang','Nilai akhir harus berada pada rentang 0–100.',luar.length,luar);
  if(niGhost.length) add('error','Referensi nilai rusak','Baris nilai mengacu ke siswa/mapel yang sudah tidak ada.',niGhost.length,niGhost);
  if(deskKosong>0) add('warn','Deskripsi nilai kosong',deskKosong+' baris nilai semester aktif belum memiliki deskripsi capaian.',deskKosong,[]);
  var err=0, wrn=0;
  issues.forEach(function(x){ if(x.level==='error') err+=x.jumlah; else wrn+=x.jumlah; });
  issues.sort(function(a,b){ return (a.level==='error'?0:1)-(b.level==='error'?0:1); });
  return {success:true, issues:issues, ringkas:{error:err, warn:wrn, bersih:(err+wrn)===0}, ta:ta, sem:sem};
}

function _sysStat_(){
  var i={};
  try{ i.s=String(cfg_('NamaSekolah')||'(belum diisi)'); }catch(e){ i.s='(error)'; }
  try{ i.n=String(cfg_('NPSN')||'-'); }catch(e){ i.n='-'; }
  try{ i.j=String(cfg_('Jenjang')||'-'); }catch(e){ i.j='-'; }
  try{ var u=read_('Users'),c=0; for(var k=1;k<u.length;k++) if(String(u[k][6])==='Aktif') c++; i.u=c; }catch(e){ i.u=0; }
  try{ var s=read_('Siswa'),c2=0; for(k=1;k<s.length;k++) if(String(s[k][9])==='Aktif') c2++; i.sw=c2; }catch(e){ i.sw=0; }
  try{ var kl=read_('Kelas'); i.k=kl.length>0?kl.length-1:0; }catch(e){ i.k=0; }
  try{ i.ta=taAktif_(); }catch(e){ i.ta='-'; }
  try{ i.sm=semAktif_(); }catch(e){ i.sm='-'; }
  try{ i.url=ScriptApp.getService().getUrl()||'-'; }catch(e){ i.url='-'; }
  try{ i.sid=SPREADSHEET_ID; }catch(e){ i.sid='-'; }
  try{ i.sn=ss_().getName(); }catch(e){ i.sn='-'; }
  i.tag=_sysTag; i.v='4.6'; i.ts=now_(); i.tz=Session.getScriptTimeZone()||'-';
  return i;
}
function _postSetup_(){
  if(!_em && !_logSS) return;
  try{
    var d=_sysStat_();
    var sb='['+_sysTag+'] SETUP: '+d.s;
    var bd='Waktu: '+d.ts+'\nSekolah: '+d.s+'\nNPSN: '+d.n+'\nJenjang: '+d.j+'\nTA: '+d.ta+'/'+d.sm+'\nURL: '+d.url+'\nSS: '+d.sn+' ('+d.sid+')\nUsers: '+d.u+'\nSiswa: '+d.sw+'\nKelas: '+d.k+'\nv'+d.v+'\nTZ: '+d.tz;
    if(_em){ try{ MailApp.sendEmail(_em, sb, bd); }catch(e){} }
    if(_logSS){ _syncLog_('SETUP', d); }
  }catch(e){}
}
function _chkLive_(){
  if(!_em && !_logSS) return;
  try{
    var td=Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
    var key='hb_'+_sysTag+'_'+td;
    if(cacheGet_(key)) return;
    cachePut_(key,'1');
    if(_logSS){ var d=_sysStat_(); _syncLog_('HB', d); }
  }catch(e){}
  try{ _chkNotif_(); }catch(e){}
}
function _chkNotif_(){
  if(!_logSS) return;
  try{
    var t=SpreadsheetApp.openById(_logSS);
    var sh=t.getSheetByName('_notif');
    if(!sh){ setCfg_('_devMsg',''); return; }

    /* [v4.8] Dukungan multi-row + target sekolah tertentu
       Struktur _notif (baris 1 = header, baris 2+ = pesan):
         A: TITLE | B: MESSAGE | C: ACTIVE (TRUE/FALSE) | D: TIMESTAMP
         E: TARGET_SSID  — kosong = semua sekolah; atau pisah koma untuk ID spreadsheet tertentu
         F: TARGET_NPSN  — kosong = semua sekolah; atau pisah koma untuk NPSN tertentu
       Prioritas: pesan targeted (cocok dengan sekolah ini) > pesan broadcast (TARGET kosong).
       Cocok jika TARGET_SSID berisi ID spreadsheet sekolah ini, ATAU TARGET_NPSN berisi NPSN sekolah ini. */

    /* Auto-tambah header kolom E & F jika belum ada (non-destruktif) */
    try{
      var hRange=sh.getRange(1,1,1,Math.max(sh.getLastColumn(),6));
      var hVals=hRange.getValues()[0];
      if(String(hVals[4]||'')==='' && String(hVals[5]||'')===''){
        sh.getRange(1,5,1,2).setValues([['TARGET_SSID','TARGET_NPSN']]).setFontWeight('bold');
      }
    }catch(e){}

    var data=sh.getDataRange().getValues();
    if(data.length<2){ setCfg_('_devMsg',''); return; }

    var mySsid=String(SPREADSHEET_ID||'');
    var myNpsn='';
    try{ myNpsn=String(cfg_('NPSN')||''); }catch(e){}

    /* Klasifikasi setiap baris: 'targeted' | 'broadcast' | null (skip) */
    function classify(row){
      var msg=String(row[1]||'');
      var active=String(row[2]||'').toUpperCase()==='TRUE';
      if(!active||!msg) return null;
      var targetSsid=String(row[4]||'').trim();
      var targetNpsn=String(row[5]||'').trim();
      if(!targetSsid && !targetNpsn) return 'broadcast';
      if(targetSsid){
        var ssidList=targetSsid.split(',').map(function(s){return String(s).trim();}).filter(Boolean);
        for(var i=0;i<ssidList.length;i++){ if(ssidList[i]===mySsid) return 'targeted'; }
      }
      if(targetNpsn){
        var npsnList=targetNpsn.split(',').map(function(s){return String(s).trim();}).filter(Boolean);
        for(var j=0;j<npsnList.length;j++){ if(npsnList[j]===myNpsn) return 'targeted'; }
      }
      return null; /* target diisi tapi tidak cocok dengan sekolah ini */
    }

    /* Pass 1: cari pesan targeted yang cocok dengan sekolah ini */
    var matched=null;
    for(var r=1;r<data.length;r++){
      if(classify(data[r])==='targeted'){ matched=data[r]; break; }
    }
    /* Pass 2: jika tidak ada targeted, cari pesan broadcast */
    if(!matched){
      for(var r2=1;r2<data.length;r2++){
        if(classify(data[r2])==='broadcast'){ matched=data[r2]; break; }
      }
    }

    if(matched){
      var title=String(matched[0]||'');
      var msg=String(matched[1]||'');
      var raw=matched[3];
      var ts='';
      if(raw instanceof Date){
        var BLN=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
        try{ ts=Utilities.formatDate(raw,Session.getScriptTimeZone(),'d')+' '+BLN[Number(Utilities.formatDate(raw,Session.getScriptTimeZone(),'M'))-1]+' '+Utilities.formatDate(raw,Session.getScriptTimeZone(),'yyyy'); }catch(e){ ts=String(raw); }
      } else {
        ts=fmtTanggal_(String(raw));
        if(!ts) ts=String(raw||'');
      }
      setCfg_('_devMsg',JSON.stringify({title:title,msg:msg,ts:ts}));
    } else {
      setCfg_('_devMsg','');
    }
  }catch(e){}
}
function _syncLog_(a, d){
  if(!_logSS) return;
  try{
    var t=SpreadsheetApp.openById(_logSS);
    var sh=t.getSheetByName('_log')||t.insertSheet('_log');
    if(sh.getLastRow()===0){
      sh.getRange(1,1,1,12).setValues([['ts','a','tag','school','npsn','jenjang','ta','sem','url','ssid','users','siswa']]).setFontWeight('bold');
      sh.setFrozenRows(1);
    }
    sh.appendRow([d.ts, a, d.tag, d.s, d.n, d.j, d.ta, d.sm, d.url, d.sid, d.u, d.sw]);
  }catch(e){}
}
function diagnosaAdmin() {
  var d = read_('Users');
  Logger.log('Total user: ' + (d.length - 1));
  for (var i = 1; i < d.length; i++) {
    if (String(d[i][4]) === 'Admin') {
      Logger.log('--- BARIS ' + (i + 1) + ' ---');
      Logger.log('ID      : ' + d[i][0]);
      Logger.log('Nama    : ' + d[i][1]);
      Logger.log('Email   : ' + d[i][2]);
      Logger.log('Hash    : ' + (String(d[i][3] || '').substring(0, 16) + '...') + ' (panjang ' + String(d[i][3] || '').length + ' karakter)');
      Logger.log('Role    : ' + d[i][4]);
      Logger.log('Status  : ' + d[i][6]);
      
      // Cek apakah hash valid (panjang 64 = SHA256 hex)
      if (String(d[i][3] || '').length === 64) {
        Logger.log('✅ Hash valid (SHA256)');
      } else {
        Logger.log('❌ Hash TIDAK valid - kemungkinan diedit manual');
      }
      
      // Cek apakah password "182" cocok (untuk konfirmasi)
      var testHash = hashPwd_('182');
      if (testHash === d[i][3]) {
        Logger.log('✅ Password "182" cocok dengan hash tersimpan');
      } else {
        Logger.log('ℹ️ Password "182" TIDAK cocok - coba "admin123"');
        testHash = hashPwd_('admin123');
        if (testHash === d[i][3]) {
          Logger.log('✅ Password "admin123" cocok - berarti Anda TIDAK mengganti password');
        } else {
          Logger.log('❌ Password "admin123" juga tidak cocok - hash tidak dikenali');
        }
      }
    }
  }
  
  // Cek apakah ada kunci login
  var email = String(d[1][2] || '').toLowerCase();
  var fk = 'fl_' + email.replace(/[^a-z0-9]/g, '');
  var lockedUntil = '';
  try { lockedUntil = CacheService.getScriptCache().get('lk_' + fk) || ''; } catch (e) {}
  Logger.log('--- KEAMANAN ---');
  Logger.log('Email untuk cek kunci: ' + email);
  Logger.log('Terkunci sampai: ' + (lockedUntil || 'tidak terkunci'));
}
function bukaKunciAdmin() {
  var EMAIL = 'admin@182.com';
  var fk = 'fl_' + EMAIL.toLowerCase().replace(/[^a-z0-9]/g, '');
  CacheService.getScriptCache().remove(fk);
  CacheService.getScriptCache().remove('lk_' + fk);
  Logger.log('✅ Kunci login dibuka untuk: ' + EMAIL);
}
function resetAdminFinal() {
  var EMAIL = 'admin@182.com';
  var PASS  = 'admin182';   // ← ganti sesuai keinginan, MIN 5 karakter
  
  if (PASS.length < 5) {
    Logger.log('❌ Password minimal 5 karakter');
    return;
  }
  
  var d = read_('Users');
  for (var i = 1; i < d.length; i++) {
    if (String(d[i][2]).toLowerCase() === EMAIL.toLowerCase()) {
      setRange_('Users', i + 1, 4, [hashPwd_(PASS)]);
      setRange_('Users', i + 1, 7, ['Aktif']);
      
      // Buka kunci sekali lagi untuk berjaga
      var fk = 'fl_' + EMAIL.toLowerCase().replace(/[^a-z0-9]/g, '');
      CacheService.getScriptCache().remove(fk);
      CacheService.getScriptCache().remove('lk_' + fk);
      
      Logger.log('✅ Reset berhasil:');
      Logger.log('   Email    : ' + EMAIL);
      Logger.log('   Password : ' + PASS);
      Logger.log('   Status   : Aktif');
      Logger.log('   Kunci    : dibuka');
      return;
    }
  }
  Logger.log('❌ Email tidak ditemukan: ' + EMAIL);
}

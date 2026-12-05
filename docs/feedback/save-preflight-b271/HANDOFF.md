# 讀檔前置檢查

正式基底 2cd6f099d72a980bfa24dd7ae0f79676918884e8；上一候選 0136479bcfe399b1a5809c96770273baa7e48213；Strategy e77e0a3afe7415bdadb6d5f3ac6c92ebf31d308d，CAS起始v521。依 Issue 8 的繼續遊戲要求，獨立修正選單與讀檔判斷不一致。檢查發生在還原呼叫前。缺少可選集合欄位的舊存檔仍可讀取。拒絕時保留原始內容。

十項可驗收項目：種子0；種子上界；舊版建築佇列相容；未知文明；未知地形；不支援的版本；不合法的種子；損壞單位表；損壞建築佇列；畸形JSON。每一項對照選單可見性、是否呼叫還原、是否修改原始資料。44項Node回歸PASS。Chromium實際將正常存檔改成四種可重現的損壞變體，基線四種皆錯誤顯示繼續。候選四種皆拒絕，原始文字保留，還原原合法檔後種子0原生繼續仍成功。另保留基線 FAIL。

這是此基底已知結構的前置檢查，並未涵蓋所有損壞情形，也不做存檔自動修復或清除。若日後需要提示損壞原因，另作介面改進。候選待審，未驗收完整戰役或合併。

# Save preflight

Formal base 2cd6f099d72a980bfa24dd7ae0f79676918884e8, preceding candidate 0136479bcfe399b1a5809c96770273baa7e48213, Strategy e77e0a3afe7415bdadb6d5f3ac6c92ebf31d308d and CAS start v521. The Issue 8 Continue flow now shares its validation with restore. Validation happens before mutation and accepts legacy saves without optional collections. It preserves rejected data.

Ten acceptance items cover seed zero, maximum seed, legacy building queue, unknown civilization, unknown biome, unsupported version, invalid seed, invalid units, invalid queue and malformed JSON. Each checks visibility, restore invocation and preservation. All 44 Node checks passed. In Chromium the baseline exposed Continue for all four deliberately corrupted variants. The candidate hid it without deleting the file. Returning to the saved valid seed-zero data allowed native Continue. Original failures are archived.

This guards known shapes consumed by the target and is not exhaustive save validation. Automatic repair and deletion are out of scope. The candidate is pending review. No full campaign or merge acceptance.

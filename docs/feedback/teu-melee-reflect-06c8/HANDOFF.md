# 條頓城心近戰反傷

- 問題與修正：以結算的近戰傷害類型判定反傷。首領的地面傷害仍命中城心，遠處的首領不會因此扣血。相同的貼身攻擊前後仍會反傷。
- Node：保留舊版遠處首領扣 1 HP 的 FAIL。修正版定向測試 35 PASS。
- Chromium 受控場景：距城心 6 格的首領施加地面傷害，城心扣 19.2 HP，首領從誤扣 1 HP 改為 0。貼身攻擊對城心與首領分別扣 19.2 與 1 HP，前後一致。自然戰役未測。
- 本輪第 7 項。下一步從現有規格及可重現案例中挑選獨立問題。

# Teuton melee reflection

The building passive now checks the resolved melee damage type. The controlled Chromium comparison retained 19.2 damage to the Town Center in both conditions and removed the erroneous 1 HP reflection onto the boss six tiles away. Adjacent melee still reflected 1 HP. The original Node failure and the 35 passing targeted tests are archived here. Natural campaign play was not tested.

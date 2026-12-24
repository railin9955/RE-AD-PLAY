# Re:play × Re:ad

코코포리아 로그 html을 책 내지와 표지로 조판해 PDF로 내보내는 편집기입니다.
빌드 과정 없는 정적 웹페이지라서, 이 폴더를 그대로 올리면 바로 동작합니다.

- 로그 파일, 이미지, 글꼴은 모두 방문자의 브라우저 안에서만 처리되고 서버로 보내지지 않습니다.
- 작업 내용은 방문자 브라우저의 IndexedDB에 저장됩니다.

## GitHub Pages로 올리기
1. GitHub에서 새 공개(Public) 저장소를 만듭니다. 무료 계정은 공개 저장소에서만 Pages를 쓸 수 있습니다.
2. 저장소의 Add file → Upload files에 이 폴더 안의 내용을 모두 끌어다 놓고 Commit합니다. index.html이 저장소 맨 위에 있어야 합니다.
3. Settings → Pages에서 Source를 "Deploy from a branch", Branch를 main / (root)로 두고 Save합니다.
4. 1~2분 뒤 https://(아이디).github.io/(저장소 이름)/ 에서 열립니다.

## 다른 무료 방법
- Cloudflare Pages: Workers & Pages → Create → Pages → Upload assets에 이 폴더를 끌어다 놓으면 됩니다. Git 저장소가 필요 없습니다.
- Netlify Drop (app.netlify.com/drop): 폴더를 끌어다 놓으면 바로 주소가 생깁니다.

## 포함된 라이브러리
- pdf-lib (MIT), fontkit (MIT), DOMPurify (Apache-2.0 / MPL-2.0)
- fonts/ 폴더의 글꼴은 공개 배포가 허용된 글꼴입니다. 공개하기 전에 각 글꼴의 라이선스 문서를 함께 확인해 주세요.

# Thử cổng cài đặt trên npm 12 (12/12/2026)

Mục đích: kiểm tra `allowScripts` do `tools/actions.py::write_policy` ghi có được npm 12 hiểu đúng không.

- Môi trường: container `node:22`, `npm install -g npm@12` (12.2.3), registry cục bộ Verdaccio 6 trên mạng Docker riêng. Token trong `run.sh` chỉ dùng cho registry cục bộ này.
- Gói thử (`pkgs/`): 3 gói vô hại tự viết, `postinstall` chỉ ghi tệp `POSTINSTALL_RAN` trong chính thư mục gói.
- Các bước: publish 3 gói → `npm install --ignore-scripts` để có lockfile (3 mục `resolved`) → `make_policy.py` gọi `write_policy` (duyệt `gate-ok`, chặn `gate-bad`, để `gate-pending` chờ người xem) → cài lại bằng `package.policy.json`.

Kết quả (`out/install.log`):

| Gói | Quyết định | `allowScripts` | `postinstall` |
| --- | --- | --- | --- |
| gate-ok@1.0.0 | approve | `"gate-ok@1.0.0": true` | chạy |
| gate-bad@1.0.0 | deny | `"gate-bad": false` | bị chặn |
| gate-pending@1.0.0 | review | không ghi | bị chặn, npm 12 báo "not covered by allowScripts" |

Chạy lại:

```sh
docker network create v12net
docker run -d --name v12reg --network v12net -v "$PWD/verdaccio/config.yaml:/verdaccio/conf/config.yaml:ro" verdaccio/verdaccio:6
python make_policy.py out &   # sửa đường dẫn repo trong file nếu cần
docker run --rm --network v12net -v "$PWD:/work" node:22 sh /work/run.sh
```

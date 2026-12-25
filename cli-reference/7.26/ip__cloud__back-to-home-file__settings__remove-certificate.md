# remove-certificate

> Deletes the File Share certificate from /certificate. It works only when no share exists; otherwise, it fails with cannot remove certificate while file shares active. The next share requests a new certificate. See...

-----------

## ip/cloud/back-to-home-file/settings/remove-certificate 
**Syscap:** cloud-vpn
**Type:** Command

Deletes the File Share certificate from `/certificate`. It works only when no share exists; otherwise, it fails with `cannot remove certificate while file shares active`. The next share requests a new certificate. See [Stop File Share](./docs/network-management/cloud/file-share/#stop-file-share).

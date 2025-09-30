export function Api(bgContext) {
    this.bgContext = bgContext;

    this.getImageBase64 = (url) => {
        return new Promise((resolve, reject) => {
            fetch(url, { type: 'GET' })
              .then(data => {
                if (data.status === 200) {
                  let reader = new FileReader();
                  reader.onloadend = () => { resolve(reader.result); }
                  data.blob().then(value => {
                    reader.readAsDataURL(value);
                  })
                } else {
                    reject({ status: data.status, url });
                }
            })
              .catch(() => {
                  reject({ status: -1, url });
              });
        });
    };

    this.getUserInfo = () => {
        const url = this.bgContext.config.filterApi + '/session/user-info';
        return new Promise((resolve, reject) => {
          fetch(url, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json'
            },
          })
            .then(data => {
              if (data.status === 200) {
                  resolve(data.json());
              } else {
                  reject({ status: data.status, url });
              }
            })
            .catch(() => {
              reject({ status: -1, url });
            })
        });
    }

    this.sendReport = (accountId, imageInfo) => {
        const url = this.bgContext.config.reportUrl;
        const json = JSON.stringify({
            proxyUsername: accountId,
            good: true,
            url: imageInfo.url,
            content: imageInfo.content,
            daemonUrl: imageInfo.daemonUrl,
            referrer: imageInfo.referrer,
        });

        return new Promise((resolve, reject) => {
            fetch(
              url,
              {
                  method: "PUT",
                  headers: {
                      "Content-Type": "application/json;charset=UTF-8"
                  },
                  body: json,
              }
            )
              .then(data => {
                  if (data.status === 200) {
                      resolve();
                  } else {
                      reject({ status: data.status, url });
                  }
              })
              .catch(() => {
                  reject({ status: -1, url });
              })
        });
    };
}
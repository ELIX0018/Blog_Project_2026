import { getCookie} from './auth'
// @ts-ignore
import axios from "axios";
// @ts-ignore
import qs from "qs";

//post请求头
//  axios.defaults.headers.post['Content-Type'] = 'application/x-www-form-urlencoded;charset=UTF-8';

//允许跨域携带cookie信息
axios.defaults.withCredentials = true;
//设置超时
axios.defaults.timeout = 15000;

axios.interceptors.request.use(
    (config:any) => {
        // 设置请求头参数，从cookie获取token
        const token = getCookie('appleToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error:any)  => {
        return Promise.reject(error);
    }
);

axios.interceptors.response.use(
    (response:any)  => {
        if (response.status == 200) {
            return Promise.resolve(response);
        } else {
            return Promise.reject(response);
        }
    },
    (error:any)  => {
    }
);

    /**
     * @param {String} url
     * @param {Object} data
     * @returns Promise
     */
    const  qsPost=(url:string, data:any)=> {
        return new Promise((resolve, reject) => {
              axios({
                  method: 'post',
                  url,
                  data: qs.stringify(data),
              })
                  .then((res:any)  => {

                      resolve(res.data)
                  })
                  .catch((err:any)  => {

                      reject(err)
                  });

        })
    };
const  post=(url:string, data:any)=> {
      return new Promise((resolve, reject) => {
          axios({
                  method: 'post',
                  url,
                  data: data,
              })
              .then((res:any)  => {
                  resolve(res.data)
              })
              .catch((err:any)  => {
                  // 修复错误处理，确保返回统一格式的错误对象
                  if (err.response) {
                    // 服务器返回了错误响应
                    reject({
                      response: {
                        data: err.response.data
                      }
                    });
                  } else if (err.request) {
                    // 请求已发出但没有收到响应
                    reject({
                      data: {
                        ec: '-1',
                        em: '网络错误，请检查连接'
                      }
                    });
                  } else {
                    // 其他错误
                    reject({
                      data: {
                        ec: '-1',
                        em: err.message || '请求失败'
                      }
                    });
                  }
              });

      })
  };
const get=(url:string, data:any) =>{
        return new Promise((resolve, reject) => {
            axios({
                    method: 'get',
                    url,
                    params: data,
                })
                .then((res:any)  => {
                    resolve(res.data)
                })
                .catch((err:any)  => {

                    reject(err)
                })

        })
    };

const put=(url:string, data:any) =>{
        return new Promise((resolve, reject) => {
            axios({
                    method: 'put',
                    url,
                    data: data,
                })
                .then((res:any)  => {
                    resolve(res.data)
                })
                .catch((err:any)  => {

                    reject(err)
                })

        })
    };

const del=(url:string) =>{
        return new Promise((resolve, reject) => {
            axios({
                    method: 'delete',
                    url,
                })
                .then((res:any)  => {
                    resolve(res.data)
                })
                .catch((err:any)  => {

                    reject(err)
                })

        })
    };

export  {qsPost,
    post,
    get,
    put,
    del};







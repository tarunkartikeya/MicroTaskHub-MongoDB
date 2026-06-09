export const apibaseurl = "";
export const imgurl = import.meta.env.BASE_URL;
export function callApi(reqMethod, apiUrl, jsonData, formData, responseHandler, jwtToken = "")
{
    const headers = {};
    if (jsonData) headers["Content-Type"] = "application/json";
    if (jwtToken) headers["Token"] = jwtToken;

    const options = {
        method: reqMethod,
        credentials: "include",
        headers: headers,
        body: jsonData ? JSON.stringify(jsonData) : formData ? formData : undefined
    };

    fetch(apiUrl, options)
        .then((res) => {
            if (!res.ok) throw new Error(`Request failed: ${res.status} ${res.statusText}`);
            return res.json();
        })
        .then((data) => responseHandler(data))
        .catch((err) => {
            responseHandler({ code: 0, message: err.message });
            alert(err.message);
        });
}

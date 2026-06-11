import { getAppCookie, unsetAppCookie } from '@/';
import useToast from './useToast';
import { useRouter } from 'vue-router';

export async function useApi(
    endpoint: string,
    { method = 'GET', body = null }: { method?: string; body?: any }
) {
    try {
        const config = useRuntimeConfig();
        const baseUrl = "http://gold_unitlink.test/api/v1/";
        // const baseUrl = "https://perlara.ir/api/v1/";
        const url = `${baseUrl}${endpoint}`;
        const token = getAppCookie('shoes_store_saeed_token');

        const headers: HeadersInit = {
            Accept: 'application/json',
        };

        
        // Content-Type 
        const isFormData = body instanceof FormData;
        if (!isFormData && body) {
            headers['Content-Type'] = 'application/json';
        }

        // Authorization
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const options: RequestInit = {
            method,
            headers,
            body: isFormData ? body : body ? JSON.stringify(body) : undefined,
        };

        const response = await fetch(url, options);

        if (!response.ok) {
            const errorData = await response.json();

            if (response.status === 401) {
                unsetAppCookie('shoes_store_saeed_token');
                useToast().error({ title: '', message: errorData.message });
                useRouter().push({ name: 'auth-login' });
                return;
            }

            if (errorData?.errors) {
                for (const field in errorData.errors) {
                    errorData.errors[field].forEach((msg: string) => {
                        useToast().error({ title: '', message: msg });
                    });
                }
            }

            if (errorData?.message) {
                useToast().error({ title: '', message: errorData.message });
            }

            return;
        }

        // Success
        else{
            const data = await response.json()
            if (data.message) {
                useToast().success({
                    title:'',
                    message: data.message,
                    status:''
                })
            }
            return data
        }
    } catch (error: any) {
        throw error;
    }
}

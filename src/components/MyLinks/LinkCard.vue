<template>
<n-spin :show="linkLoading">
  <n-form
      ref="formRef"
      :model="editLinkModel"
      label-placement="left"
      label-width="auto"
      require-mark-placement="right-hanging"
  >
    <n-grid cols="2" x-gap="10" item-responsive>
      <n-grid-item span="2 820:1 1025:1">
        <n-form-item label="联系邮箱:" path="linkEmail" :rules="emailRules">
          <n-auto-complete
              ref="editModelEmailRef"
              v-model:value="editLinkModel.linkEmail"
              :input-props="{
                  autocomplete: 'disabled'
                }"
              :options="emailOptions"
              placeholder="审核结果将通过邮箱发送给您"
              clearable
              @blur="validateField('linkEmail')"
              @update:value="onEmailChange"
          />
        </n-form-item>
      </n-grid-item>
      <n-grid-item span="2 820:1 1025:1">
        <n-form-item label="网站名称:" path="linkName" :rules="nameRules">
          <n-input  ref="linkNameRef"  @keydown.enter="saveLink"   clearable v-model:value="editLinkModel.linkName" placeholder="请输入网站名称"/>
        </n-form-item>
      </n-grid-item>
      <n-grid-item span="2 820:1 1025:1">
        <n-form-item label="网站地址:" path="linkLink" :rules="urlRules">
          <n-input  ref="linkLinkRef"  @keydown.enter="saveLink"  clearable v-model:value="editLinkModel.linkLink" placeholder="请输入网站地址，如：https://example.com"/>
        </n-form-item>
      </n-grid-item>
     <n-grid-item span="2 820:1 1025:1">
        <n-form-item label="网站图标:" path="linkIcon" :rules="iconUrlRules">
          <n-input  ref="linkIconRef"  @keydown.enter="saveLink"  clearable  v-model:value="editLinkModel.linkIcon" placeholder="请输入网站图标地址"/>
        </n-form-item>
      </n-grid-item>
     <n-grid-item span="2 820:1 1025:1">
        <n-form-item label="网站描述:" path="linkDescribe" :rules="describeRules">
          <n-input ref="linkDescribeRef"  @keydown.enter="saveLink"   clearable  v-model:value="editLinkModel.linkDescribe" placeholder="请输入网站描述"/>
        </n-form-item>
      </n-grid-item>

      <n-grid-item span="2">
        <n-space justify="center">
          <n-form-item>

            <n-button @click="closeBtn">
              取消
            </n-button>&nbsp;
            <n-button type="info" @click="saveLink">
              确认
            </n-button>
          </n-form-item>
        </n-space>

      </n-grid-item>

    </n-grid>


  </n-form>
</n-spin>
</template>

<script setup lang="ts">

import {computed, ref} from "vue";
import {FormInst, FormRules, InputInst, useMessage, useNotification} from "naive-ui";
import {VaeStore} from "../../store";
import {storeToRefs} from "pinia";
import {createLinkApi} from "../../utils/api";

const validateEmail = (email: string): boolean => {
  if (!email || !email.trim()) return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
};

const validateUrl = (url: string): boolean => {
  if (!url || !url.trim()) return false;
  try {
    new URL(url.trim());
    return true;
  } catch {
    const urlRegex = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/;
    return urlRegex.test(url.trim());
  }
};

const emit=defineEmits(['closeBtn', 'linkAdded']);
const formRef = ref<FormInst | null>(null);
const editModelEmailRef = ref<InputInst | null>(null)
const linkNameRef = ref<InputInst | null>(null)
const linkLinkRef = ref<InputInst | null>(null)
const linkIconRef = ref<InputInst | null>(null)
const linkDescribeRef = ref<InputInst | null>(null)
const notification = useNotification();
const message = useMessage()
const store = VaeStore();
let {clientWidth,distanceToBottom,distanceToTop,userInfo} = storeToRefs(store);
const linkLoading=ref(false)
const editLinkModel = ref({
  linkName: '',
  linkLink: '',
  linkIcon: '',
  linkDescribe: '',
  linkEmail: '',
  linkId: '',
})

const emailRules: FormRules = {
  linkEmail: [
    {
      required: true,
      validator: (rule: any, value: string) => {
        if (!value || !value.trim()) {
          return new Error('请输入联系邮箱');
        }
        if (!validateEmail(value)) {
          return new Error('请输入有效的邮箱地址');
        }
        return true;
      },
      trigger: ['blur', 'input']
    }
  ]
};

const nameRules: FormRules = {
  linkName: [
    {
      required: true,
      validator: (rule: any, value: string) => {
        if (!value || !value.trim()) {
          return new Error('请输入网站名称');
        }
        return true;
      },
      trigger: ['blur', 'input']
    }
  ]
};

const urlRules: FormRules = {
  linkLink: [
    {
      required: true,
      validator: (rule: any, value: string) => {
        if (!value || !value.trim()) {
          return new Error('请输入网站地址');
        }
        if (!validateUrl(value)) {
          return new Error('请输入有效的网址，如：https://example.com');
        }
        return true;
      },
      trigger: ['blur', 'input']
    }
  ]
};

const iconUrlRules: FormRules = {
  linkIcon: [
    {
      required: true,
      validator: (rule: any, value: string) => {
        if (!value || !value.trim()) {
          return new Error('请输入网站图标地址');
        }
        if (!validateUrl(value)) {
          return new Error('请输入有效的图标地址');
        }
        return true;
      },
      trigger: ['blur', 'input']
    }
  ]
};

const describeRules: FormRules = {
  linkDescribe: [
    {
      required: true,
      validator: (rule: any, value: string) => {
        if (!value || !value.trim()) {
          return new Error('请输入网站描述');
        }
        return true;
      },
      trigger: ['blur', 'input']
    }
  ]
};

const validateField = (field: string) => {
  formRef.value?.validate((errors) => {
    // 验证后错误状态会自动更新
  });
};

const onEmailChange = () => {
  // 邮箱变化时延迟验证，让用户有时间选择自动补全
};

const { linkInfo,isAdd } = defineProps({
  linkInfo:null,
  isAdd:{type:Boolean},
})
if(linkInfo){
  editLinkModel.value={...linkInfo};
}

const saveLink=async()=>{
  try {
    await formRef.value?.validate();
  } catch {
    return;
  }

  let {linkName,
    linkLink,
    linkIcon,
    linkDescribe,
    linkEmail}=editLinkModel.value;

  if (!validateEmail(linkEmail)) {
    message.error('请输入有效的邮箱地址');
    editModelEmailRef.value?.focus();
    return;
  }

  if (!validateUrl(linkLink)) {
    message.error('请输入有效的网站地址');
    linkLinkRef.value?.focus();
    return;
  }

  if (linkIcon && !validateUrl(linkIcon)) {
    message.error('请输入有效的图标地址');
    linkIconRef.value?.focus();
    return;
  }

  linkLoading.value=true;
  if(!isAdd){
    update_Links();

  }else{
    await add_Links();
  }
  setTimeout(()=>{
    linkLoading.value=false;
  },1000)

}

const add_Links=async()=>{
  try {
    const { linkName, linkLink, linkIcon, linkDescribe, linkEmail } = editLinkModel.value;
    const response = await createLinkApi({
      link_name: linkName,
      link_link: linkLink,
      link_icon: linkIcon,
      link_describe: linkDescribe,
      link_email: linkEmail
    });
    if (response.ec === '0') {
      message.success(response.em);
      setTimeout(() => {
        emit('linkAdded');
        emit('closeBtn');
      }, 1000);
    } else {
      message.error(response.em);
    }
  } catch (error: any) {
    if (error.response?.data?.em) {
      message.error(error.response.data.em);
    } else {
      message.error('添加友链失败，请稍后重试');
    }
    console.error('添加友链失败:', error);
  }
}

const update_Links=()=>{
  console.log(editLinkModel.value)
}



//关闭友链
const closeBtn=()=>{
  emit('closeBtn')
}

const emailOptions = computed(() => {
  const email = editLinkModel.value.linkEmail || '';
  if (!email.includes('@')) {
    return ['@qq.com', '@163.com', '@gmail.com', '@outlook.com'].map((suffix) => ({
      label: email + suffix,
      value: email + suffix
    }));
  }
  return [];
});
</script>

<style scoped>

</style>

<template>
  <BackgroundPlate title="友情链接" description="人有没有钱是看不出来的,当我们在街上擦肩而过的时候,你绝不会想到我竟然是超级会员?" color="#1976d2"></BackgroundPlate>
 <n-grid :cols="8" >
    <n-gi style="min-height: 100vh" :offset="clientWidth>1075?1:0" :span="clientWidth>1075?6:8">
      <n-card v-if="isAdmin" class="margin-bottom10" :embedded="isdarkTheme" :bordered="!isdarkTheme">
        <template #header>
          <n-h2 class="margin-bottom0" prefix="bar" type="warning" >
            待审核友链申请
          </n-h2>
        </template>
        <template #header-extra>
          <n-badge :value="pendingLinks.length" :max="99" type="warning">
            <n-button strong secondary type="warning" @click="refreshAllAdminData">
              刷新
            </n-button>
          </n-badge>
        </template>
        <n-spin :show="pendingLoading">
          <n-empty v-if="pendingLinks.length === 0" size="large" description="暂无待审核的友链申请">
          </n-empty>
          <n-grid x-gap="12" :cols="4" item-responsive v-else>
            <n-gi span="4 400:2 800:2 1075:1" v-for="(link, index) in pendingLinks" :key="link.id">
              <n-card :bordered="!isdarkTheme" size="small">
                <n-thing content-indented>
                  <template #avatar>
                    <n-avatar :src="link.link_icon" size="large">
                      <n-icon :component="LinkOutline" />
                    </n-avatar>
                  </template>
                  <template #header>
                    <n-text strong>{{ link.link_name }}</n-text>
                  </template>
                  <template #header-extra>
                    <n-tag type="warning" size="small">待审核</n-tag>
                  </template>
                  <template #description>
                    <n-text depth="3">{{ link.link_link }}</n-text>
                  </template>
                  <template #content>
                    <n-text depth="2">{{ link.link_describe || '暂无描述' }}</n-text>
                    <n-divider style="margin: 8px 0" />
                    <n-text depth="3" tag="div">
                      <n-icon :component="MailOutline" style="margin-right: 4px" />
                      联系邮箱: {{ link.link_email || '未填写' }}
                    </n-text>
                    <n-text depth="3" tag="div">
                      <n-icon :component="TimeOutline" style="margin-right: 4px" />
                      申请时间: {{ formatDate(link.created_at) }}
                    </n-text>
                  </template>
                  <template #action>
                    <n-space justify="end">
                      <n-button size="small" type="error" secondary @click="rejectLink(link)">
                        <template #icon>
                          <n-icon :component="CloseOutline" />
                        </template>
                        拒绝
                      </n-button>
                      <n-button size="small" type="success" secondary @click="approveLink(link)">
                        <template #icon>
                          <n-icon :component="CheckmarkOutline" />
                        </template>
                        通过
                      </n-button>
                    </n-space>
                  </template>
                </n-thing>
              </n-card>
              <br>
            </n-gi>
          </n-grid>
        </n-spin>
      </n-card>

      <n-card v-if="isAdmin && showRejected" class="margin-bottom10" :embedded="isdarkTheme" :bordered="!isdarkTheme">
        <template #header>
          <n-h2 class="margin-bottom0" prefix="bar" type="error" >
            已拒绝友链申请
          </n-h2>
        </template>
        <template #header-extra>
          <n-badge :value="rejectedLinks.length" :max="99" type="error">
            <n-button strong secondary type="default" @click="showRejected = !showRejected">
              {{ showRejected ? '收起' : '展开' }}
            </n-button>
          </n-badge>
        </template>
        <n-spin :show="rejectedLoading">
          <n-empty v-if="rejectedLinks.length === 0" size="large" description="暂无已拒绝的友链申请">
          </n-empty>
          <n-grid x-gap="12" :cols="4" item-responsive v-else>
            <n-gi span="4 400:2 800:2 1075:1" v-for="(link, index) in rejectedLinks" :key="link.id">
              <n-card :bordered="!isdarkTheme" size="small">
                <n-thing content-indented>
                  <template #avatar>
                    <n-avatar :src="link.link_icon" size="large">
                      <n-icon :component="LinkOutline" />
                    </n-avatar>
                  </template>
                  <template #header>
                    <n-text strong>{{ link.link_name }}</n-text>
                  </template>
                  <template #header-extra>
                    <n-tag type="error" size="small">已拒绝</n-tag>
                  </template>
                  <template #description>
                    <n-text depth="3">{{ link.link_link }}</n-text>
                  </template>
                  <template #content>
                    <n-text depth="2">{{ link.link_describe || '暂无描述' }}</n-text>
                    <n-divider style="margin: 8px 0" />
                    <n-text depth="3" tag="div">
                      <n-icon :component="MailOutline" style="margin-right: 4px" />
                      联系邮箱: {{ link.link_email || '未填写' }}
                    </n-text>
                    <n-text depth="3" tag="div">
                      <n-icon :component="TimeOutline" style="margin-right: 4px" />
                      拒绝时间: {{ formatDate(link.updated_at) }}
                    </n-text>
                  </template>
                  <template #action>
                    <n-space justify="end">
                      <n-button size="small" type="error" secondary @click="deleteRejectedLink(link)">
                        <template #icon>
                          <n-icon :component="TrashOutline" />
                        </template>
                        删除
                      </n-button>
                      <n-button size="small" type="info" secondary @click="reconsiderLink(link)">
                        <template #icon>
                          <n-icon :component="RefreshOutline" />
                        </template>
                        重新审核
                      </n-button>
                    </n-space>
                  </template>
                </n-thing>
              </n-card>
              <br>
            </n-gi>
          </n-grid>
        </n-spin>
      </n-card>

      <n-card :embedded="isdarkTheme" :bordered="!isdarkTheme">
        <template #header>
          <n-h2 class="margin-bottom0" prefix="bar" type="info" >
            友链说明
          </n-h2>
        </template>
        <template #header-extra>
           <n-button strong secondary type="info" @click="addlinkShowModal=true">
             申请友链
        </n-button>
        </template>
          <n-icon size="22"><CloseOutline/></n-icon>经常宕机
          <n-icon size="22"><CloseOutline/></n-icon>不合法规
          <n-icon size="22"><CloseOutline/></n-icon>插边球站
          <n-icon size="22"><CloseOutline/></n-icon>红标报毒
          <n-icon size="22"><CheckmarkOutline/></n-icon> 原创优先
          <n-icon size="22"><CheckmarkOutline/></n-icon> 技术优先
        <br>
        <n-h6 class="margin-bottom0">本站链接如下：</n-h6>
         <n-text tag="div"> 名称：张苹果</n-text>
         <n-text tag="div"> 网址：https://www.zhangpingguo.com/</n-text>
         <n-text tag="div"> 图标：https://www.zhangpingguo.com</n-text>
         <n-text tag="div"> 描述：这个人很简单，没什么好说的。</n-text>
        <br>
        <n-text depth="3">温馨提示：本站友链随机排列，不定时清除失效友链。</n-text>
        <n-divider />
        <n-h2 prefix="bar" type="info" >
          友链列表
        </n-h2>
        <n-grid x-gap="12" :cols="4" item-responsive>
          <n-gi  span="4 400:2 800:2 1075:1" v-for="(link,index) in linkList" :key="index">
            <LinkCardBox :link="link"></LinkCardBox>
            <br>
          </n-gi>
        </n-grid>
        <n-empty v-if="linkList.length==0 && !loadingEnd" size="large" description="暂无友链">
        </n-empty>

      </n-card>
    </n-gi>
  </n-grid>
  <!--  新增-->
  <n-modal     :mask-closable="false"  v-model:show="addlinkShowModal">
    <n-card
        :style="{'width':clientWidth>1025?'500px':'96%'}"
        title="友链信息填写"
        :bordered="false"
        size="huge"
        role="dialog"
        aria-modal="true"
    >
      <template #header-extra>
        <n-button tertiary @click="addlinkShowModal=false">
          <template #icon>
            <n-icon size="22">
              <CloseOutline/>
            </n-icon>
          </template>
        </n-button>
      </template>
<!--      编辑获取新增友链卡片-->
      <LinkCard  @closeBtn="closeBtn" @linkAdded="handleLinkAdded"  :isAdd="true"></LinkCard>
    </n-card>
  </n-modal>
</template>

<script setup lang="ts">
import BackgroundPlate from '../components/background/BackgroundPlate.vue'
import LinkCardBox from '../components/FriendLink/LinkCardBox.vue'
import LinkCard from '../components/MyLinks/LinkCard.vue'
import {CheckmarkOutline,CloseOutline,LinkOutline,MailOutline,TimeOutline,TrashOutline,RefreshOutline} from '@vicons/ionicons5'
import {VaeStore} from "../store";
import {storeToRefs} from "pinia";
import {inject, onActivated, ref, onMounted, computed} from "vue";
import {useMessage, useDialog} from "naive-ui";
import {onBeforeRouteLeave} from "vue-router";
import {getLinksApi, getPendingLinksApi, getRejectedLinksApi, approveLinkApi, rejectLinkApi, updateLinkStatusApi, deleteLinkApi} from "../utils/api";
import {formatDate} from "../utils/function";
const store = VaeStore();
let {clientWidth,distanceToBottom,distanceToTop,isdarkTheme,userInfo} = storeToRefs(store);
const linkList=ref<any>([]);
const loadingEnd=ref(false);
const addlinkShowModal=ref(false);
const message = useMessage()
const dialog = useDialog()

const pendingLinks = ref<any[]>([]);
const pendingLoading = ref(false);
const rejectedLinks = ref<any[]>([]);
const rejectedLoading = ref(false);
const showRejected = ref(false);

const isAdmin = computed(() => {
  return userInfo.value && userInfo.value.userPowerId >= 999;
});

const closeBtn=()=>{
  addlinkShowModal.value=false;
}

const handleLinkAdded = () => {
  get_LinksAll();
  if (isAdmin.value) {
    refreshAllAdminData();
  }
};

const get_LinksAll=async()=>{
  try {
    const response = await getLinksApi();
    if (response.ec === '0') {
      linkList.value = response.data.map((item: any) => ({
        linkName: item.link_name,
        linkLink: item.link_link,
        linkIcon: item.link_icon,
        linkDescribe: item.link_describe
      }));
    } else {
      message.error(response.em);
    }
  } catch (error) {
    message.error('获取友链失败，请稍后重试');
    console.error('获取友链失败:', error);
  } finally {
    loadingEnd.value = true;
  }
}

const refreshPendingLinks = async () => {
  if (!isAdmin.value) return;
  pendingLoading.value = true;
  try {
    const response = await getPendingLinksApi();
    if (response.ec === '0') {
      pendingLinks.value = response.data;
    } else {
      message.error(response.em);
    }
  } catch (error) {
    console.error('获取待审核友链失败:', error);
  } finally {
    pendingLoading.value = false;
  }
};

const refreshRejectedLinks = async () => {
  if (!isAdmin.value) return;
  rejectedLoading.value = true;
  try {
    const response = await getRejectedLinksApi();
    if (response.ec === '0') {
      rejectedLinks.value = response.data;
    } else {
      message.error(response.em);
    }
  } catch (error) {
    console.error('获取已拒绝友链失败:', error);
  } finally {
    rejectedLoading.value = false;
  }
};

const refreshAllAdminData = () => {
  refreshPendingLinks();
  refreshRejectedLinks();
};

const approveLink = (link: any) => {
  dialog.success({
    title: '审核通过',
    content: `确定通过 [${link.link_name}] 的友链申请吗？`,
    positiveText: '确定',
    negativeText: '取消',
    onPositiveClick: async () => {
      try {
        const response = await approveLinkApi(link.id);
        if (response.ec === '0') {
          message.success(`已通过 [${link.link_name}] 的友链申请`);
          refreshAllAdminData();
          get_LinksAll();
        } else {
          message.error(response.em);
        }
      } catch (error) {
        message.error('操作失败，请稍后重试');
        console.error('审核通过失败:', error);
      }
    }
  });
};

const rejectLink = (link: any) => {
  dialog.warning({
    title: '拒绝申请',
    content: `确定拒绝 [${link.link_name}] 的友链申请吗？拒绝后该申请将保留在已拒绝列表中，可重新审核。`,
    positiveText: '确定拒绝',
    negativeText: '取消',
    onPositiveClick: async () => {
      try {
        const response = await rejectLinkApi(link.id);
        if (response.ec === '0') {
          message.success(`已拒绝 [${link.link_name}] 的友链申请`);
          refreshAllAdminData();
        } else {
          message.error(response.em);
        }
      } catch (error) {
        message.error('操作失败，请稍后重试');
        console.error('拒绝申请失败:', error);
      }
    }
  });
};

const reconsiderLink = (link: any) => {
  dialog.info({
    title: '重新审核',
    content: `确定将 [${link.link_name}] 重新设为待审核状态吗？`,
    positiveText: '确定',
    negativeText: '取消',
    onPositiveClick: async () => {
      try {
        const response = await updateLinkStatusApi(link.id, 0);
        if (response.ec === '0') {
          message.success(`已将 [${link.link_name}] 重新设为待审核状态`);
          refreshAllAdminData();
        } else {
          message.error(response.em);
        }
      } catch (error) {
        message.error('操作失败，请稍后重试');
        console.error('重新审核失败:', error);
      }
    }
  });
};

const deleteRejectedLink = (link: any) => {
  dialog.error({
    title: '删除记录',
    content: `确定删除 [${link.link_name}] 的申请记录吗？此操作不可恢复。`,
    positiveText: '确定删除',
    negativeText: '取消',
    onPositiveClick: async () => {
      try {
        const response = await deleteLinkApi(link.id);
        if (response.ec === '0') {
          message.success(`已删除 [${link.link_name}] 的申请记录`);
          refreshRejectedLinks();
        } else {
          message.error(response.em);
        }
      } catch (error) {
        message.error('操作失败，请稍后重试');
        console.error('删除记录失败:', error);
      }
    }
  });
};

// 组件挂载时获取友链列表
onMounted(() => {
  get_LinksAll();
  if (isAdmin.value) {
    refreshAllAdminData();
  }
});

//滚动条回到原位
const scrollBy = inject<Function>('scrollBy');
const remeberScroll=ref(0);
// 跳转路由守卫
onBeforeRouteLeave((to, from, next) => {
  // 将当前位置进行一个状态保存
  remeberScroll.value = distanceToTop.value;
  next()
})
//   组件激活
onActivated(() => {
  scrollBy? scrollBy(remeberScroll.value):''
})

</script>
<style scoped>
.margin-bottom0{
  margin-top: 5px;
  margin-bottom: 0px;
}
.margin-bottom10{
  margin-bottom: 10px;
}
</style>

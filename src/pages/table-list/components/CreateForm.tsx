import { PlusOutlined } from '@ant-design/icons';
import {
  type ActionType,
  ModalForm,
  ProFormText,
  ProFormTextArea,
} from '@ant-design/pro-components';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FormattedMessage, useIntl } from '@umijs/max';
import { Button, message } from 'antd';
import type { FC } from 'react';
import { addRule } from '@/services/ant-design-pro/api';

interface CreateFormProps {
  reload?: ActionType['reload'];
}

const CreateForm: FC<CreateFormProps> = (props) => {
  // reload: 父组件 (table-list) 的 ProTable 刷新函数, 创建成功后调用
  const { reload } = props;

  const [messageApi, contextHolder] = message.useMessage();
  const queryClient = useQueryClient();
  /**
   * @en-US International configuration
   * @zh-CN 国际化配置
   * */
  const intl = useIntl();

  // useMutation: 创建操作的服务端状态
  // - mutateAsync: 返回 Promise 的触发函数 (ModalForm onFinish 里 await)
  // - isPending: 提交中 → 确定按钮 loading, 防止重复提交
  // - onSuccess: 提示 → 失效列表缓存 → 刷新表格
  //   ★ 缓存失效是 react-query 的核心价值: invalidateQueries 让列表查询自动重新拉取
  const { mutateAsync: run, isPending: loading } = useMutation({
    mutationFn: addRule,
    onSuccess: () => {
      messageApi.success('Added successfully');
      queryClient.invalidateQueries({ queryKey: ['rule'] });
      reload?.();
    },
    onError: () => {
      messageApi.error('Adding failed, please try again!');
    },
  });

  return (
    <>
      {contextHolder}
      <ModalForm
        title={intl.formatMessage({
          id: 'pages.searchTable.createForm.newRule',
          defaultMessage: 'New rule',
        })}
        trigger={
          <Button type="primary" icon={<PlusOutlined />}>
            <FormattedMessage id="pages.searchTable.new" defaultMessage="New" />
          </Button>
        }
        width="400px"
        modalProps={{ okButtonProps: { loading } }}
        onFinish={async (value) => {
          try {
            await run({ data: value as API.RuleListItem });
            return true;
          } catch {
            return false;
          }
        }}
      >
        <ProFormText
          rules={[
            {
              required: true,
              message: (
                <FormattedMessage
                  id="pages.searchTable.ruleName"
                  defaultMessage="Rule name is required"
                />
              ),
            },
          ]}
          width="md"
          name="name"
        />
        <ProFormTextArea width="md" name="desc" />
      </ModalForm>
    </>
  );
};

export default CreateForm;
